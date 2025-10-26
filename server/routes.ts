import type { Express } from "express";
import { createServer } from "http";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { openaiService } from "./openai";
import { simpleExportService } from "./simpleExport";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { createCheckoutSession, createBillingPortalSession, handleWebhook } from "./stripe";
import { ObjectPermission } from "./objectAcl";
import { insertResourceSchema, insertGenerationHistorySchema, insertAnalyticsSchema } from "@shared/schema";
import { z } from "zod";
import {
  sanitizeResourceTitle,
  sanitizeResourceDescription,
  sanitizeEducationalContent,
  sanitizeTopic,
  sanitizeSubject,
  sanitizeChatInput,
  sanitizeLearningObjectives,
  sanitizeMetadata,
  sanitizeGeneratedContent // Renamed from sanitizeTextInput
} from "./utils/sanitization";

const generateResourceSchema = z.object({
  subject: z.string(),
  examBoard: z.string(),
  yearGroup: z.string(),
  topic: z.string(),
  resourceType: z.enum(["presentation", "worksheet", "quiz", "exam_paper", "lesson_plan"]),
  learningObjectives: z.array(z.string()).optional(),
  includePriorKnowledge: z.boolean().optional(),
  includeDifferentiation: z.boolean().optional(),
  additionalRequirements: z.string().optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint - must be before auth setup
  app.get('/health', async (req, res) => {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      checks: {
        database: { status: 'unknown', message: '' },
        auth: { status: 'unknown', message: '' },
        openai: { status: 'unknown', message: '' },
        storage: { status: 'unknown', message: '' }
      }
    };

    let overallStatus = 'healthy';

    // Check database connection
    try {
      await storage.healthCheck();
      health.checks.database = { status: 'healthy', message: 'Database connection successful' };
    } catch (error: any) {
      health.checks.database = { status: 'unhealthy', message: error.message || 'Database connection failed' };
      overallStatus = 'unhealthy';
    }

    // Check authentication configuration
    try {
      if (!process.env.REPLIT_DOMAINS || !process.env.REPL_ID) {
        throw new Error('Auth environment variables missing');
      }
      health.checks.auth = { status: 'healthy', message: 'Auth configured correctly' };
    } catch (error: any) {
      health.checks.auth = { status: 'unhealthy', message: error.message || 'Auth configuration failed' };
      overallStatus = 'degraded';
    }

    // Check OpenAI API key
    try {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('OpenAI API key not configured');
      }
      health.checks.openai = { status: 'healthy', message: 'OpenAI API key configured' };
    } catch (error: any) {
      health.checks.openai = { status: 'unhealthy', message: error.message || 'OpenAI not configured' };
      overallStatus = 'degraded';
    }

    // Check object storage
    try {
      const objectStorageService = new ObjectStorageService();
      // Basic check that service can be instantiated
      health.checks.storage = { status: 'healthy', message: 'Object storage service available' };
    } catch (error: any) {
      health.checks.storage = { status: 'unhealthy', message: error.message || 'Storage service failed' };
      overallStatus = 'degraded';
    }

    health.status = overallStatus;

    // Return appropriate status code
    const statusCode = overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 207 : 503;
    res.status(statusCode).json(health);
  });

  // Liveness probe - simple check that server is responding
  app.get('/health/live', (req, res) => {
    res.status(200).json({ status: 'alive', timestamp: new Date().toISOString() });
  });

  // Readiness probe - check if server is ready to accept traffic
  app.get('/health/ready', async (req, res) => {
    try {
      await storage.healthCheck();
      res.status(200).json({ status: 'ready', timestamp: new Date().toISOString() });
    } catch (error) {
      res.status(503).json({ status: 'not ready', timestamp: new Date().toISOString(), error: 'Database not ready' });
    }
  });

  // Stripe webhook - must be before body parsing middleware
  app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const signature = req.headers['stripe-signature'];
    
    if (!signature) {
      return res.status(400).send('Missing stripe-signature header');
    }

    try {
      await handleWebhook(req.body, signature as string);
      res.json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error);
      res.status(400).send(`Webhook Error: ${error.message}`);
    }
  });

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const user = await storage.getUser(userId);
      const subscriptionStatus = await storage.checkSubscriptionStatus(userId);
      res.json({ ...user, subscription: subscriptionStatus });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Subscription status endpoint
  app.get('/api/subscription/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const status = await storage.checkSubscriptionStatus(userId);
      res.json(status);
    } catch (error) {
      console.error("Error checking subscription:", error);
      res.status(500).json({ error: "Failed to check subscription status" });
    }
  });

  // Create Stripe checkout session
  app.post('/api/subscription/create-checkout', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const session = await createCheckoutSession(
        userId, 
        user.email || '', 
        user.stripeCustomerId || undefined
      );
      
      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ error: error.message || "Failed to create checkout session" });
    }
  });

  // Create Stripe billing portal session
  app.post('/api/subscription/billing-portal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any).claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.stripeCustomerId) {
        return res.status(400).json({ error: "No subscription found" });
      }

      const session = await createBillingPortalSession(user.stripeCustomerId);
      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Error creating portal session:", error);
      res.status(500).json({ error: error.message || "Failed to create billing portal session" });
    }
  });

  // Middleware to check subscription on resource operations
  const requireActiveSubscription = async (req: any, res: any, next: any) => {
    try {
      const userId = (req.user as any).claims.sub;
      const status = await storage.checkSubscriptionStatus(userId);
      
      if (!status.isActive) {
        return res.status(403).json({ 
          error: "Subscription required", 
          message: "Your trial has ended. Please subscribe to continue using EduGen AI.",
          subscriptionRequired: true
        });
      }
      
      next();
    } catch (error) {
      console.error("Subscription check error:", error);
      res.status(500).json({ error: "Failed to verify subscription" });
    }
  };

  // Object storage routes for file serving
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req, res) => {
    const userId = (req.user as any)?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get upload URL for file uploads
  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // AI resource generation endpoint
  app.post("/api/generate", isAuthenticated, requireActiveSubscription, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = generateResourceSchema.parse(req.body);

      // Sanitize all input data
      const sanitizedData = {
        ...validatedData,
        subject: sanitizeSubject(validatedData.subject),
        topic: sanitizeTopic(validatedData.topic),
        additionalRequirements: validatedData.additionalRequirements ?
          sanitizeEducationalContent(validatedData.additionalRequirements) : undefined
      };

      const startTime = Date.now();

      // Generate content with OpenAI
      console.log('Generating resource for:', validatedData);
      const generatedContent = await openaiService.generateEducationalResource(sanitizedData);
      console.log('Generated content preview:', {
        title: generatedContent.title,
        contentLength: generatedContent.content?.length || 0,
        hasStructure: !!generatedContent.structure,
        learningObjectives: generatedContent.learningObjectives?.length || 0
      });

      const generationTime = Date.now() - startTime;

      // Save resource to database with sanitization
      const resource = await storage.createResource({
        title: sanitizeResourceTitle(generatedContent.title),
        description: sanitizeResourceDescription(`AI-generated ${sanitizedData.resourceType} for ${sanitizedData.subject}`),
        content: sanitizeEducationalContent(generatedContent.content),
        type: sanitizedData.resourceType,
        subject: sanitizedData.subject,
        examBoard: sanitizedData.examBoard as any,
        yearGroup: sanitizedData.yearGroup as any,
        topic: sanitizedData.topic,
        learningObjectives: sanitizeLearningObjectives(generatedContent.learningObjectives),
        priorKnowledge: sanitizeLearningObjectives(generatedContent.priorKnowledge),
        metadata: sanitizeMetadata(generatedContent.metadata),
        createdBy: userId,
      });

      // Log generation history
      await storage.createGenerationHistory({
        resourceId: resource.id,
        prompt: `Generate ${validatedData.resourceType} for ${validatedData.subject} - ${validatedData.topic}`,
        parameters: validatedData,
        generationTime,
        userId,
      });

      // Log analytics event
      await storage.createAnalyticsEvent({
        userId,
        resourceId: resource.id,
        action: "created",
        metadata: { type: validatedData.resourceType, subject: sanitizedData.subject },
      });

      res.json({ resource, generated: true });
    } catch (error) {
      console.error("Error generating resource:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to generate resource" });
    }
  });

  // Generate differentiated versions of a resource
  app.post("/api/generate/differentiate", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user.claims.sub;
      const { resourceId } = req.body;

      if (!resourceId) {
        return res.status(400).json({ error: "Resource ID is required" });
      }

      // Get the original resource
      const originalResource = await storage.getResource(resourceId);
      if (!originalResource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      // Check if user owns the resource
      if (originalResource.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const startTime = Date.now();

      // Generate differentiated versions
      const differentiatedVersions = await openaiService.generateDifferentiatedVersions(originalResource);

      const generationTime = Date.now() - startTime;

      // Save all three differentiated versions
      const savedVersions: any = {};

      for (const [level, content] of Object.entries(differentiatedVersions)) {
        const savedResource = await storage.createResource({
          title: `${originalResource.title} (${level.charAt(0).toUpperCase() + level.slice(1)})`,
          description: `${level.charAt(0).toUpperCase() + level.slice(1)} level version of: ${originalResource.title}`,
          content: content.content,
          type: originalResource.type,
          subject: originalResource.subject,
          examBoard: originalResource.examBoard,
          yearGroup: originalResource.yearGroup,
          topic: originalResource.topic,
          learningObjectives: content.learningObjectives,
          priorKnowledge: content.priorKnowledge,
          metadata: {
            ...content.metadata,
            differentiationLevel: level,
            originalResourceId: resourceId,
            generationDate: new Date().toISOString()
          },
          createdBy: userId
        });

        savedVersions[level] = savedResource;

        // Log generation history for each version
        await storage.createGenerationHistory({
          resourceId: savedResource.id,
          prompt: `Generate ${level} level differentiated version of: ${originalResource.title}`,
          parameters: {
            originalResourceId: resourceId,
            differentiationLevel: level
          },
          generationTime: generationTime / 3, // Split time across three generations
          userId,
        });

        // Log analytics event
        await storage.createAnalyticsEvent({
          userId,
          resourceId: savedResource.id,
          action: "created",
          metadata: {
            type: originalResource.type,
            subject: originalResource.subject,
            differentiationLevel: level,
            generatedFrom: "differentiation"
          },
        });
      }

      res.json({ resources: savedVersions, generated: true });
    } catch (error) {
      console.error("Differentiation generation error:", error);
      res.status(500).json({ error: "Failed to generate differentiated versions" });
    }
  });

  // Generate lesson plan from presentation
  app.post("/api/generate/lesson-from-presentation", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user.claims.sub;
      const { presentationId, examBoardSpecs } = req.body;

      if (!presentationId) {
        return res.status(400).json({ error: "Presentation ID is required" });
      }

      // Get the presentation data
      const presentation = await storage.getResource(presentationId);
      if (!presentation) {
        return res.status(404).json({ error: "Presentation not found" });
      }

      // Check if user owns the presentation
      if (presentation.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const startTime = Date.now();

      // Generate lesson plan from presentation
      const lessonPlan = await openaiService.generateLessonPlanFromPresentation(presentation, examBoardSpecs);

      const generationTime = Date.now() - startTime;

      // Save the generated lesson plan
      const savedLessonPlan = await storage.createResource({
        title: `Lesson Plan: ${presentation.title}`,
        description: `AI-generated lesson plan based on presentation: ${presentation.title}`,
        content: lessonPlan.content,
        type: "lesson_plan",
        subject: presentation.subject,
        examBoard: presentation.examBoard,
        yearGroup: presentation.yearGroup,
        topic: presentation.topic,
        learningObjectives: lessonPlan.learningObjectives,
        priorKnowledge: lessonPlan.priorKnowledge,
        metadata: {
          ...lessonPlan.metadata,
          generatedFromPresentation: presentationId,
          generationDate: new Date().toISOString()
        },
        createdBy: userId
      });

      // Log generation history
      await storage.createGenerationHistory({
        resourceId: savedLessonPlan.id,
        prompt: `Generate lesson plan from presentation: ${presentation.title}`,
        parameters: {
          presentationId,
          examBoardSpecs,
          sourceType: 'presentation'
        },
        generationTime,
        userId,
      });

      // Log analytics event
      await storage.createAnalyticsEvent({
        userId,
        resourceId: savedLessonPlan.id,
        action: "created",
        metadata: {
          type: "lesson_plan",
          subject: presentation.subject,
          generatedFrom: "presentation"
        },
      });

      res.json({ resource: savedLessonPlan, generated: true });
    } catch (error) {
      console.error("Lesson plan generation error:", error);
      res.status(500).json({ error: "Failed to generate lesson plan from presentation" });
    }
  });

  // Resource CRUD endpoints
  app.get("/api/resources", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { subject, type, examBoard, yearGroup, limit } = req.query;

      const resources = await storage.searchResources({
        userId,
        subject,
        type,
        examBoard,
        yearGroup: yearGroup as any,
      });

      res.json(resources.slice(0, limit ? parseInt(limit) : undefined));
    } catch (error) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ error: "Failed to fetch resources" });
    }
  });

  app.get("/api/resources/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const resource = await storage.getResource(req.params.id);

      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      // Check if user owns the resource or if it's public
      if (resource.createdBy !== userId && !resource.isPublic) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Log view analytics
      await storage.createAnalyticsEvent({
        userId,
        resourceId: resource.id,
        action: "viewed",
      });

      res.json(resource);
    } catch (error) {
      console.error("Error fetching resource:", error);
      res.status(500).json({ error: "Failed to fetch resource" });
    }
  });

  app.put("/api/resources/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const resource = await storage.getResource(req.params.id);

      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      if (resource.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const updates = insertResourceSchema.partial().parse(req.body);
      const updatedResource = await storage.updateResource(req.params.id, updates);

      res.json(updatedResource);
    } catch (error) {
      console.error("Error updating resource:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update resource" });
    }
  });

  app.delete("/api/resources/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const resource = await storage.getResource(req.params.id);

      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      if (resource.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      await storage.deleteResource(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting resource:", error);
      res.status(500).json({ error: "Failed to delete resource" });
    }
  });

  // Analytics endpoints
  app.get("/api/analytics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { timeframe = 'week' } = req.query;

      const analytics = await storage.getUserAnalytics(userId, timeframe);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Share resource endpoint
  app.post("/api/resources/:id/share", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const resource = await storage.getResource(req.params.id);

      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      if (resource.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Make resource public
      await storage.updateResource(req.params.id, { isPublic: true });

      // Log share analytics
      await storage.createAnalyticsEvent({
        userId,
        resourceId: resource.id,
        action: "shared",
      });

      res.json({ success: true, shareUrl: `/shared/${resource.id}` });
    } catch (error) {
      console.error("Error sharing resource:", error);
      res.status(500).json({ error: "Failed to share resource" });
    }
  });

  // Enhance existing resource endpoint
  app.post("/api/resources/:id/enhance", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { enhancementType } = req.body;

      const resource = await storage.getResource(req.params.id);

      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      if (resource.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const enhancedContent = await openaiService.enhanceExistingResource(
        resource.content || "",
        enhancementType
      );

      const updatedResource = await storage.updateResource(req.params.id, {
        content: enhancedContent.content,
        metadata: { ...(resource.metadata as object || {}), ...(enhancedContent.metadata as object || {}), enhanced: true },
      });

      res.json(updatedResource);
    } catch (error) {
      console.error("Error enhancing resource:", error);
      res.status(500).json({ error: "Failed to enhance resource" });
    }
  });

  // Upload and set ACL for file resources
  app.put("/api/resources/:id/file", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { fileUrl } = req.body;

      if (!fileUrl) {
        return res.status(400).json({ error: "fileUrl is required" });
      }

      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }

      if (resource.createdBy !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        fileUrl,
        {
          owner: userId,
          visibility: resource.isPublic ? "public" : "private",
        }
      );

      const updatedResource = await storage.updateResource(req.params.id, {
        fileUrl: objectPath,
      });

      res.json({ objectPath, resource: updatedResource });
    } catch (error) {
      console.error("Error setting file:", error);
      res.status(500).json({ error: "Failed to set file" });
    }
  });

  // Curriculum Planning endpoints
  app.get("/api/curriculum-plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const plans = await storage.getCurriculumPlans(userId);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching curriculum plans:", error);
      res.status(500).json({ error: "Failed to fetch curriculum plans" });
    }
  });

  app.post("/api/curriculum-plans/generate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const planData = req.body;

      // Generate curriculum plan using AI
      const generatedPlan = await openaiService.generateCurriculumPlan(planData);

      // Save to database
      const curriculumPlan = await storage.createCurriculumPlan({
        ...planData,
        createdBy: userId
      });

      // Generate and save units
      if (generatedPlan.yearPlans) {
        for (const yearPlan of generatedPlan.yearPlans) {
          for (const termPlan of yearPlan.termPlans) {
            for (const unit of termPlan.units) {
              await storage.createCurriculumUnit({
                curriculumPlanId: curriculumPlan.id,
                title: unit.title,
                description: unit.description || '',
                yearGroup: yearPlan.year,
                term: termPlan.term,
                sequenceOrder: unit.sequenceOrder,
                estimatedLessons: unit.duration,
                learningObjectives: unit.learningObjectives,
                keyVocabulary: unit.keyVocabulary || [],
                priorKnowledge: unit.priorKnowledge || [],
                futureLinks: unit.futureLinks || [],
                assessmentType: unit.assessmentType
              });
            }
          }
        }
      }

      res.json({
        curriculumPlan,
        generatedContent: generatedPlan
      });
    } catch (error) {
      console.error("Error generating curriculum plan:", error);
      res.status(500).json({ error: "Failed to generate curriculum plan" });
    }
  });

  // Curriculum Plan Export endpoints
  app.get("/api/curriculum-plans/:id/export/:format", isAuthenticated, async (req: any, res) => {
    try {
      const { id, format } = req.params;
      const userId = req.user?.claims?.sub;

      // Get curriculum plan and units
      const curriculumPlan = await storage.getCurriculumPlans(userId).then(plans =>
        plans.find(p => p.id === id)
      );

      if (!curriculumPlan) {
        return res.status(404).json({ error: "Curriculum plan not found" });
      }

      const units = await storage.getCurriculumUnits(id);

      const exportData = {
        curriculumPlan,
        units
      };

      switch (format.toLowerCase()) {
        case 'csv':
          await simpleExportService.exportToCSV(exportData, res);
          break;
        case 'html':
        case 'word':
        case 'pdf':
          await simpleExportService.exportToHTML(exportData, res);
          break;
        default:
          res.status(400).json({ error: "Invalid export format. Use: csv, html, word, or pdf" });
      }
    } catch (error) {
      console.error("Error exporting curriculum plan:", error);
      res.status(500).json({ error: "Failed to export curriculum plan" });
    }
  });

  // Bloom's Taxonomy Questions Generation endpoint
  app.post("/api/generate-blooms-questions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { topic, subject, yearGroup, examBoard, questionsPerLevel, includeMarkScheme } = req.body;

      if (!topic || !subject || !yearGroup) {
        return res.status(400).json({ error: "Topic, subject, and year group are required" });
      }

      // Generate Bloom's taxonomy questions
      const bloomsQuestions = await openaiService.generateBloomsQuestions({
        topic,
        subject,
        yearGroup: yearGroup as any,
        examBoard: examBoard || 'AQA',
        questionsPerLevel: questionsPerLevel || 3,
        includeMarkScheme: includeMarkScheme || false
      });

      // Create resource entry
      const resource = await storage.createResource({
        title: `Bloom's Taxonomy Questions: ${topic}`,
        description: `Comprehensive questions across all six levels of Bloom's Taxonomy for ${subject}`,
        content: JSON.stringify(bloomsQuestions),
        type: "quiz",
        subject,
        examBoard: examBoard || 'AQA',
        yearGroup: yearGroup as any,
        topic,
        learningObjectives: [
          "Demonstrate knowledge recall and recognition",
          "Show comprehension and understanding",
          "Apply knowledge to new situations",
          "Analyze relationships and patterns",
          "Evaluate and make judgments",
          "Create original solutions and ideas"
        ],
        priorKnowledge: [`Basic understanding of ${topic}`, `${yearGroup} level ${subject} knowledge`],
        isPublic: false,
        createdBy: userId,
        metadata: {
          generated_at: new Date().toISOString(),
          bloom_levels: 6,
          total_questions: bloomsQuestions.totalQuestions || (questionsPerLevel || 3) * 6,
          content_source: "bloom_taxonomy_ai",
          question_types: ["remember", "understand", "apply", "analyze", "evaluate", "create"]
        }
      });

      // Track generation history
      await storage.createGenerationHistory({
        userId,
        resourceId: resource.id,
        prompt: `Bloom's Taxonomy questions for ${topic}`,
        parameters: {
          bloom_levels: 6,
          questions_per_level: questionsPerLevel || 3,
          include_mark_scheme: includeMarkScheme || false
        }
      });

      res.json({
        resource,
        bloomsQuestions
      });
    } catch (error) {
      console.error("Error generating Bloom's taxonomy questions:", error);
      res.status(500).json({ error: "Failed to generate Bloom's taxonomy questions" });
    }
  });

  // AI Chat Assistant endpoint
  app.post("/api/chat", isAuthenticated, async (req: any, res) => {
    try {
      const { question, mode = 'standard', subject, currentPage, recentActivity } = req.body;

      // Sanitize inputs
      const sanitizedQuestion = sanitizeGeneratedContent(question, 1000); // Use sanitizeGeneratedContent
      let sanitizedContext = req.body.context ? sanitizeGeneratedContent(req.body.context, 5000) : undefined; // Use sanitizeGeneratedContent

      // Enhance context with user's current activity
      if (currentPage || recentActivity) {
        const activityContext = [];
        if (currentPage) activityContext.push(`User is currently on: ${currentPage}`);
        if (recentActivity) activityContext.push(`Recent activity: ${recentActivity}`);
        sanitizedContext = sanitizedContext
          ? `${sanitizedContext}\n\n${activityContext.join('\n')}`
          : activityContext.join('\n');
      }

      if (mode === 'parent_communication') {
        // Handle parent communication generation
        const parentCommunication = await openaiService.generateParentCommunication(sanitizedQuestion, sanitizedContext);
        res.json({ response: parentCommunication });
      } else {
        // Handle standard and socratic modes
        const response = await openaiService.chatAssistant(sanitizedQuestion, sanitizedContext, mode, subject);
        res.json({ response });
      }
    } catch (error) {
      console.error("Error with chat assistant:", error);
      if (error instanceof Error && error.message.includes('sanitization')) {
        res.status(400).json({ error: "Invalid input provided" });
      } else {
        res.status(500).json({ error: "Failed to get assistant response" });
      }
    }
  });

  // Risk Assessment Generation Endpoint
  app.post("/api/generate/risk-assessment", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      // Validate request body with Zod
      const riskAssessmentSchema = z.object({
        practicalName: z.string().min(1).max(200),
        subject: z.string().min(1),
        yearGroup: z.string().min(1),
        equipmentList: z.array(z.string()).optional().default([]),
        procedures: z.array(z.string()).optional().default([]),
        environmentType: z.enum(['laboratory', 'classroom', 'outdoors', 'workshop']).default('laboratory')
      });

      const validationResult = riskAssessmentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request data",
          details: validationResult.error.errors
        });
      }

      const { practicalName, subject, yearGroup, equipmentList, procedures, environmentType } = validationResult.data;
      const startTime = Date.now();

      // Generate risk assessment
      const riskAssessment = await openaiService.generateRiskAssessment({
        practicalName,
        subject,
        yearGroup: yearGroup as any,
        equipmentList: equipmentList || [],
        procedures: procedures || [],
        environmentType: environmentType || 'laboratory'
      });

      const generationTime = Date.now() - startTime;

      // Validate and sanitize the AI-generated content
      const riskAssessmentOutputSchema = z.object({
        practicalName: z.string(),
        overview: z.string(),
        hazards: z.array(z.object({
          type: z.string(),
          description: z.string(),
          severity: z.enum(['low', 'medium', 'high']),
          likelihood: z.enum(['unlikely', 'possible', 'likely'])
        })),
        riskLevel: z.enum(['low', 'medium', 'high']),
        controlMeasures: z.array(z.object({
          hazard: z.string(),
          measure: z.string(),
          responsibility: z.string()
        })),
        safetyEquipment: z.array(z.string()),
        emergencyProcedures: z.object({
          spillage: z.string(),
          injury: z.string(),
          fire: z.string()
        }),
        technicianNotes: z.string(),
        studentBriefing: z.string()
      });

      const sanitizedRiskAssessment = riskAssessmentOutputSchema.safeParse(riskAssessment);
      if (!sanitizedRiskAssessment.success) {
        console.error("Invalid AI risk assessment output:", sanitizedRiskAssessment.error);
        return res.status(500).json({ error: "AI generated invalid risk assessment format" });
      }

      // Save the risk assessment resource with sanitized content
      const savedRiskAssessment = await storage.createResource({
        title: sanitizeResourceTitle(`Risk Assessment: ${practicalName}`),
        description: sanitizeResourceDescription(`AI-generated risk assessment for ${subject} practical work`),
        content: sanitizeEducationalContent(JSON.stringify(sanitizedRiskAssessment.data)),
        type: "risk_assessment",
        subject,
        yearGroup: yearGroup as any,
        topic: practicalName,
        learningObjectives: sanitizeLearningObjectives([`Safely conduct ${practicalName} practical`, "Follow health and safety procedures"]),
        metadata: sanitizeMetadata({
          ...sanitizedRiskAssessment.data,
          generationDate: new Date().toISOString(),
          environmentType,
          cleapssCompliant: true
        }),
        createdBy: userId
      });

      // Log generation history
      await storage.createGenerationHistory({
        resourceId: savedRiskAssessment.id,
        prompt: `Generate risk assessment for ${practicalName}`,
        parameters: {
          practicalName,
          subject,
          yearGroup: yearGroup as any,
          equipmentList,
          procedures,
          environmentType
        },
        generationTime,
        userId,
      });

      // Log analytics event
      await storage.createAnalyticsEvent({
        userId,
        resourceId: savedRiskAssessment.id,
        action: "created",
        metadata: {
          type: "risk_assessment",
          subject,
          practicalName,
          environmentType
        },
      });

      res.json({ resource: savedRiskAssessment, riskAssessment, generated: true });
    } catch (error) {
      console.error("Risk assessment generation error:", error);
      res.status(500).json({ error: "Failed to generate risk assessment" });
    }
  });

  // Enhanced Lesson Plan Generation Endpoint
  app.post("/api/generate/enhanced-lesson-plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      // Validate request body with Zod
      const enhancedLessonSchema = z.object({
        subject: z.string().min(1),
        yearGroup: z.string().min(1),
        topic: z.string().min(1).max(200),
        duration: z.number().min(10).max(180), // 10-180 minutes
        learningObjectives: z.array(z.string().min(1)).min(1),
        priorKnowledge: z.string().optional(),
        differentiation: z.object({
          sen: z.boolean(),
          eal: z.boolean(),
          gifted: z.boolean()
        }).optional(),
        lessonType: z.enum(['introduction', 'development', 'revision', 'assessment']).default('development')
      });

      const validationResult = enhancedLessonSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request data",
          details: validationResult.error.errors
        });
      }

      const { subject, yearGroup, topic, duration, learningObjectives, priorKnowledge, differentiation, lessonType } = validationResult.data;
      const startTime = Date.now();

      // Generate enhanced lesson plan
      const enhancedLessonPlan = await openaiService.generateEnhancedLessonPlan({
        subject,
        yearGroup: yearGroup as any,
        topic,
        duration,
        learningObjectives,
        priorKnowledge,
        differentiation,
        lessonType
      });

      const generationTime = Date.now() - startTime;

      // Validate and sanitize the AI-generated lesson plan content
      const lessonPlanOutputSchema = z.object({
        title: z.string(),
        duration: z.number(),
        learningObjectives: z.array(z.string()),
        successCriteria: z.array(z.string()),
        doNowActivity: z.object({
          type: z.string(),
          content: z.string(),
          instructions: z.string(),
          duration: z.number(),
          purpose: z.string()
        }),
        lessonPhases: z.array(z.object({
          phase: z.string(),
          title: z.string(),
          duration: z.number(),
          activities: z.array(z.object({
            type: z.string(),
            content: z.string(),
            teacherNotes: z.string().optional(),
            checkpoints: z.array(z.string()).optional(),
            scaffolding: z.string().optional(),
            monitoring: z.string().optional(),
            differentiation: z.string().optional(),
            assessment: z.string().optional()
          }))
        })),
        exitTicket: z.object({
          questions: z.array(z.string()),
          purpose: z.string(),
          duration: z.number(),
          type: z.string()
        }),
        misconceptionAlerts: z.array(z.string()),
        differentiation: z.object({
          support: z.array(z.string()),
          challenge: z.array(z.string()),
          accessibility: z.array(z.string())
        }),
        resourcesNeeded: z.array(z.string()),
        homeworkExtension: z.string(),
        assessmentOpportunities: z.array(z.string()),
        keyVocabulary: z.array(z.string())
      });

      const sanitizedLessonPlan = lessonPlanOutputSchema.safeParse(enhancedLessonPlan);
      if (!sanitizedLessonPlan.success) {
        console.error("Invalid AI lesson plan output:", sanitizedLessonPlan.error);
        return res.status(500).json({ error: "AI generated invalid lesson plan format" });
      }

      // Save the enhanced lesson plan with sanitized content
      const savedLessonPlan = await storage.createResource({
        title: sanitizeResourceTitle(`Enhanced Lesson: ${topic}`),
        description: sanitizeResourceDescription(`AI-generated enhanced lesson plan with structured pedagogy for ${subject}`),
        content: sanitizeEducationalContent(JSON.stringify(sanitizedLessonPlan.data)),
        type: "lesson_plan",
        subject,
        yearGroup: yearGroup as any,
        topic,
        learningObjectives: sanitizeLearningObjectives(learningObjectives),
        priorKnowledge: priorKnowledge ? sanitizeLearningObjectives([priorKnowledge]) : [],
        metadata: sanitizeMetadata({
          ...sanitizedLessonPlan.data,
          generationDate: new Date().toISOString(),
          lessonType,
          enhanced: true,
          structuredPedagogy: true,
          hasDoNowActivity: true,
          hasExitTicket: true
        }),
        createdBy: userId
      });

      // Log generation history
      await storage.createGenerationHistory({
        resourceId: savedLessonPlan.id,
        prompt: `Generate enhanced lesson plan for ${topic}`,
        parameters: {
          subject,
          yearGroup: yearGroup as any,
          topic,
          duration,
          learningObjectives,
          priorKnowledge,
          differentiation,
          lessonType
        },
        generationTime,
        userId,
      });

      // Log analytics event
      await storage.createAnalyticsEvent({
        userId,
        resourceId: savedLessonPlan.id,
        action: "created",
        metadata: {
          type: "enhanced_lesson_plan",
          subject,
          topic,
          duration,
          lessonType
        },
      });

      res.json({ resource: savedLessonPlan, lessonPlan: enhancedLessonPlan, generated: true });
    } catch (error) {
      console.error("Enhanced lesson plan generation error:", error);
      res.status(500).json({ error: "Failed to generate enhanced lesson plan" });
    }
  });

  // Calendar/Planner API endpoints

  // Get planner entries for a date range
  app.get("/api/calendar/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { startDate, endDate } = req.query;

      const entries = await storage.getPlannerEntries(userId, startDate, endDate);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching planner entries:", error);
      res.status(500).json({ error: "Failed to fetch calendar entries" });
    }
  });

  // Create a new planner entry
  app.post("/api/calendar/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      // Validate request body
      const plannerEntrySchema = z.object({
        lessonPlanId: z.string().optional(),
        className: z.string().min(1),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // YYYY-MM-DD format
        timeSlot: z.string().optional(),
        room: z.string().optional(),
        notes: z.string().optional(),
        prepStatus: z.enum(['not_started', 'in_progress', 'complete']).default('not_started')
      });

      const validationResult = plannerEntrySchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request data",
          details: validationResult.error.errors
        });
      }

      const entry = await storage.createPlannerEntry({
        ...validationResult.data,
        userId
      });

      res.json(entry);
    } catch (error) {
      console.error("Error creating planner entry:", error);
      res.status(500).json({ error: "Failed to create calendar entry" });
    }
  });

  // Update a planner entry
  app.put("/api/calendar/entries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;

      // Validate request body
      const updateSchema = z.object({
        lessonPlanId: z.string().optional(),
        className: z.string().min(1).optional(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        timeSlot: z.string().optional(),
        room: z.string().optional(),
        notes: z.string().optional(),
        prepStatus: z.enum(['not_started', 'in_progress', 'complete']).optional()
      });

      const validationResult = updateSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({
          error: "Invalid request data",
          details: validationResult.error.errors
        });
      }

      const entry = await storage.updatePlannerEntry(id, validationResult.data, userId);
      if (!entry) {
        return res.status(404).json({ error: "Calendar entry not found" });
      }

      res.json(entry);
    } catch (error) {
      console.error("Error updating planner entry:", error);
      res.status(500).json({ error: "Failed to update calendar entry" });
    }
  });

  // Delete a planner entry
  app.delete("/api/calendar/entries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;

      const success = await storage.deletePlannerEntry(id, userId);
      if (!success) {
        return res.status(404).json({ error: "Calendar entry not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting planner entry:", error);
      res.status(500).json({ error: "Failed to delete calendar entry" });
    }
  });

  // Get lesson plans for scheduling
  app.get("/api/calendar/lesson-plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const lessonPlans = await storage.getResourcesByType(userId, "lesson_plan");
      res.json(lessonPlans);
    } catch (error) {
      console.error("Error fetching lesson plans:", error);
      res.status(500).json({ error: "Failed to fetch lesson plans" });
    }
  });

  // Feedback submission endpoint
  app.post("/api/feedback", async (req, res) => {
    try {
      const { type, message, email } = req.body;

      if (!message || !type) {
        return res.status(400).json({ error: "Type and message are required" });
      }

      const userId = req.user?.id || "anonymous";
      const userEmail = req.user?.email || email || "not-provided";

      // Store feedback in database
      const feedback = await storage.createFeedback({
        userId,
        type,
        message,
        email: userEmail,
        userAgent: req.headers["user-agent"] || "unknown",
        path: req.body.path || "unknown",
      });

      console.log(`[FEEDBACK] ${type.toUpperCase()} from ${userEmail}:`, message.substring(0, 100));

      res.json({ success: true, feedbackId: feedback.id });
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      res.status(500).json({ error: "Failed to submit feedback" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}