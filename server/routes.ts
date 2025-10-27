import type { Express } from "express";
import { createServer } from "http";
import { db } from "./db";
import { users, resources, savedQuestions, userFeedback } from "@db/schema";
import { eq } from "drizzle-orm";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { setupStripeRoutes } from "./stripe";
import { storage } from "./storage";
import { generatePresentation, generateWorksheet, generateQuiz, generateExam, generateContent, generateBloomsQuestions } from "./openai";
import { uploadObject, deleteObject, getSignedUrl } from "./objectStorage";
import { exportResourceToFormat } from "./exportService";
import { exportPresentationToPDF, exportWorksheetToPDF, exportQuizToPDF, exportExamToPDF } from "./simpleExport";

// Middleware to check user role
function requireRole(role: 'admin' | 'user') {
  return async (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = req.user as any;
    const dbUser = await db.query.users.findFirst({
      where: eq(users.id, user.sub)
    });

    if (!dbUser) {
      return res.status(401).json({ message: "User not found" });
    }

    if (dbUser.role !== role) {
      return res.status(403).json({ message: "Access denied: insufficient permissions" });
    }

    next();
  };
}

export async function registerRoutes(app: Express) {
  setupAuth(app);
  const httpServer = createServer(app);

  // User info endpoint
  app.get("/api/user", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const dbUser = await db.query.users.findFirst({
      where: eq(users.id, user.sub)
    });

    res.json({
      email: dbUser?.email,
      role: dbUser?.role || 'user',
      name: dbUser?.name
    });
  });

  // Admin-only route to get all users
  app.get("/api/admin/users", isAuthenticated, requireRole('admin'), async (req, res) => {
    try {
      const allUsers = await db.query.users.findMany();
      res.json(allUsers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin-only route to get all resources
  app.get("/api/admin/resources", isAuthenticated, requireRole('admin'), async (req, res) => {
    try {
      const allResources = await db.query.resources.findMany();
      res.json(allResources);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin-only route to delete any resource
  app.delete("/api/admin/resources/:id", isAuthenticated, requireRole('admin'), async (req, res) => {
    try {
      const resourceId = parseInt(req.params.id);
      const resource = await db.query.resources.findFirst({
        where: eq(resources.id, resourceId)
      });

      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }

      if (resource.fileUrl) {
        try {
          await deleteObject(resource.fileUrl);
        } catch (error) {
          console.error("Failed to delete object from storage:", error);
        }
      }

      await db.delete(resources).where(eq(resources.id, resourceId));
      res.json({ message: "Resource deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin-only route to get system analytics
  app.get("/api/admin/analytics", isAuthenticated, requireRole('admin'), async (req, res) => {
    try {
      const totalUsers = await db.query.users.findMany();
      const totalResources = await db.query.resources.findMany();
      const totalFeedback = await db.query.userFeedback.findMany();

      res.json({
        totalUsers: totalUsers.length,
        totalResources: totalResources.length,
        totalFeedback: totalFeedback.length,
        users: totalUsers,
        recentResources: totalResources.slice(-10)
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Existing routes...
  app.get("/api/resources", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const resourceType = req.query.type as string | undefined;

    try {
      let query = db.query.resources.findMany({
        where: eq(resources.userId, user.sub),
        orderBy: (resources, { desc }) => [desc(resources.createdAt)],
      });

      const allResources = await query;
      const filteredResources = resourceType
        ? allResources.filter((r) => r.resourceType === resourceType)
        : allResources;

      res.json(filteredResources);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/resources", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const { title, content, resourceType, subject, ageGroup, learningObjectives, keyPoints, duration, difficulty, fileUrl, fileName, metadata } = req.body;

    try {
      const [resource] = await db.insert(resources).values({
        userId: user.sub,
        title,
        content,
        resourceType,
        subject,
        ageGroup,
        learningObjectives,
        keyPoints,
        duration,
        difficulty,
        fileUrl,
        fileName,
        metadata,
      }).returning();

      res.json(resource);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/resources/:id", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const resourceId = parseInt(req.params.id);

    try {
      const resource = await db.query.resources.findFirst({
        where: eq(resources.id, resourceId)
      });

      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }

      if (resource.userId !== user.sub) {
        return res.status(403).json({ message: "Not authorized to delete this resource" });
      }

      if (resource.fileUrl) {
        try {
          await deleteObject(resource.fileUrl);
        } catch (error) {
          console.error("Failed to delete object from storage:", error);
        }
      }

      await db.delete(resources).where(eq(resources.id, resourceId));
      res.json({ message: "Resource deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/generate/presentation", isAuthenticated, async (req, res) => {
    try {
      const { subject, ageGroup, learningObjectives, keyPoints, duration, title } = req.body;
      const presentation = await generatePresentation(subject, ageGroup, learningObjectives, keyPoints, duration);
      res.json({ presentation, title });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/generate/worksheet", isAuthenticated, async (req, res) => {
    try {
      const { subject, ageGroup, learningObjectives, difficulty, title } = req.body;
      const worksheet = await generateWorksheet(subject, ageGroup, learningObjectives, difficulty);
      res.json({ worksheet, title });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/generate/quiz", isAuthenticated, async (req, res) => {
    try {
      const { subject, ageGroup, learningObjectives, difficulty, title } = req.body;
      const quiz = await generateQuiz(subject, ageGroup, learningObjectives, difficulty);
      res.json({ quiz, title });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/generate/exam", isAuthenticated, async (req, res) => {
    try {
      const { subject, ageGroup, learningObjectives, difficulty, duration, title } = req.body;
      const exam = await generateExam(subject, ageGroup, learningObjectives, difficulty, duration);
      res.json({ exam, title });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/generate/content", isAuthenticated, async (req, res) => {
    try {
      const { prompt, resourceType, metadata } = req.body;
      const content = await generateContent(prompt, resourceType, metadata);
      res.json({ content });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/generate/blooms", isAuthenticated, async (req, res) => {
    try {
      const { topic, ageGroup, numQuestions } = req.body;
      const questions = await generateBloomsQuestions(topic, ageGroup, numQuestions);
      res.json({ questions });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/saved-questions", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const { topic, ageGroup, questions } = req.body;

    try {
      const [saved] = await db.insert(savedQuestions).values({
        userId: user.sub,
        topic,
        ageGroup,
        questions,
      }).returning();

      res.json(saved);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/saved-questions", isAuthenticated, async (req, res) => {
    const user = req.user as any;

    try {
      const questions = await db.query.savedQuestions.findMany({
        where: eq(savedQuestions.userId, user.sub),
        orderBy: (savedQuestions, { desc }) => [desc(savedQuestions.createdAt)],
      });

      res.json(questions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/feedback", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const { feedbackType, message, rating } = req.body;

    try {
      const [feedback] = await db.insert(userFeedback).values({
        userId: user.sub,
        feedbackType,
        message,
        rating,
      }).returning();

      res.json(feedback);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/upload", isAuthenticated, async (req, res) => {
    try {
      const { fileName, fileContent, contentType } = req.body;
      const user = req.user as any;
      const objectName = `${user.sub}/${Date.now()}-${fileName}`;

      const buffer = Buffer.from(fileContent, 'base64');
      const url = await uploadObject(objectName, buffer, contentType);

      res.json({ url, fileName, objectName });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/export/:id", isAuthenticated, async (req, res) => {
    try {
      const resourceId = parseInt(req.params.id);
      const { format } = req.body;
      const user = req.user as any;

      const resource = await db.query.resources.findFirst({
        where: eq(resources.id, resourceId)
      });

      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }

      if (resource.userId !== user.sub) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const result = await exportResourceToFormat(resource, format);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/export/presentation/pdf", isAuthenticated, async (req, res) => {
    try {
      const { content, title } = req.body;
      const pdfBuffer = await exportPresentationToPDF(content, title);
      res.json({
        pdf: pdfBuffer.toString('base64'),
        filename: `${title}.pdf`
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/export/worksheet/pdf", isAuthenticated, async (req, res) => {
    try {
      const { content, title } = req.body;
      const pdfBuffer = await exportWorksheetToPDF(content, title);
      res.json({
        pdf: pdfBuffer.toString('base64'),
        filename: `${title}.pdf`
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/export/quiz/pdf", isAuthenticated, async (req, res) => {
    try {
      const { content, title } = req.body;
      const pdfBuffer = await exportQuizToPDF(content, title);
      res.json({
        pdf: pdfBuffer.toString('base64'),
        filename: `${title}.pdf`
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/export/exam/pdf", isAuthenticated, async (req, res) => {
    try {
      const { content, title } = req.body;
      const pdfBuffer = await exportExamToPDF(content, title);
      res.json({
        pdf: pdfBuffer.toString('base64'),
        filename: `${title}.pdf`
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  setupStripeRoutes(app);

  return httpServer;
}