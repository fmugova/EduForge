import {
  users,
  resources,
  generationHistory,
  analytics,
  curriculumPlans,
  curriculumUnits,
  plannerEntries,
  feedbackTable, // Assuming feedbackTable is exported from schema
  type User,
  type UpsertUser,
  type Resource,
  type InsertResource,
  type GenerationHistory,
  type InsertGenerationHistory,
  type Analytics,
  type InsertAnalytics,
  type CurriculumPlan,
  type InsertCurriculumPlan,
  type CurriculumUnit,
  type InsertCurriculumUnit,
  type Feedback, // Assuming Feedback type is exported from schema
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, count } from "drizzle-orm";
import { getDemoResourcesByUser, getDemoAnalytics } from "./demoData";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Resource operations
  createResource(resource: InsertResource): Promise<Resource>;
  getResource(id: string): Promise<Resource | undefined>;
  getResourcesByUser(userId: string, limit?: number): Promise<Resource[]>;
  updateResource(id: string, updates: Partial<InsertResource>): Promise<Resource>;
  deleteResource(id: string): Promise<void>;
  searchResources(query: {
    userId?: string;
    subject?: string;
    type?: string;
    examBoard?: string;
    yearGroup?: string;
    isPublic?: boolean;
  }): Promise<Resource[]>;

  // Generation history operations
  createGenerationHistory(history: InsertGenerationHistory): Promise<GenerationHistory>;
  getGenerationHistoryByUser(userId: string, limit?: number): Promise<GenerationHistory[]>;

  // Analytics operations
  createAnalyticsEvent(event: InsertAnalytics): Promise<Analytics>;
  getUserAnalytics(userId: string, timeframe: 'week' | 'month' | 'term'): Promise<{
    resourcesCreated: number;
    generationsUsed: number;
    resourcesShared: number;
    resourcesByType: Record<string, number>;
  }>;

  // Curriculum planning operations
  getCurriculumPlans(userId: string): Promise<CurriculumPlan[]>;
  createCurriculumPlan(data: InsertCurriculumPlan): Promise<CurriculumPlan>;
  getCurriculumUnits(curriculumPlanId: string): Promise<CurriculumUnit[]>;
  createCurriculumUnit(data: InsertCurriculumUnit): Promise<CurriculumUnit>;

  // Planner entry operations
  getPlannerEntries(userId: string, startDate?: string, endDate?: string): Promise<any[]>;
  createPlannerEntry(data: any): Promise<any>;
  updatePlannerEntry(id: string, updates: any, userId: string): Promise<any>;
  deletePlannerEntry(id: string, userId: string): Promise<boolean>;
  getResourcesByType(userId: string, resourceType: string): Promise<Resource[]>;

  // Feedback operations
  createFeedback(data: {
    userId: string;
    type: string;
    message: string;
    email: string;
    userAgent: string;
    path: string;
  }): Promise<Feedback>;
  getAllFeedback(): Promise<Feedback[]>;

  // Subscription management
  checkSubscriptionStatus(userId: string): Promise<{ isActive: boolean; daysRemaining: number; status: string }>;

  // Health check
  healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; error?: string }>;

  // Stripe integration
  getUserByStripeCustomerId(customerId: string): Promise<User | undefined>;
  updateUserSubscription(userId: string, updates: {
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    subscriptionStatus?: string;
    subscriptionEndsAt?: Date;
  }): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
    } catch (error: any) {
      // Handle database errors gracefully (e.g., missing columns)
      console.warn("Error fetching user from database:", error.message);
      return undefined;
    }
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    try {
      // Calculate trial end date (3 months from now) for new users
      const trialEndsAt = new Date();
      trialEndsAt.setMonth(trialEndsAt.getMonth() + 3);

      const [user] = await db
        .insert(users)
        .values({
          ...userData,
          subscriptionStatus: 'trial',
          trialEndsAt: trialEndsAt,
        })
        .onConflictDoUpdate({
          target: users.id,
          set: {
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            subject: userData.subject,
            school: userData.school,
            updatedAt: new Date(),
            // Don't update subscription fields on existing users
          },
        })
        .returning();
      return user;
    } catch (error: any) {
      // Return a mock user object when database is unavailable
      console.warn("Database unavailable, returning mock user data");
      const trialEndsAt = new Date();
      trialEndsAt.setMonth(trialEndsAt.getMonth() + 3);
      
      return {
        id: userData.id || crypto.randomUUID(),
        email: userData.email || '',
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        profileImageUrl: userData.profileImageUrl || null,
        subject: null,
        school: null,
        subscriptionStatus: 'trial',
        trialEndsAt: trialEndsAt,
        subscriptionEndsAt: null,
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
  }

  async checkSubscriptionStatus(userId: string): Promise<{ isActive: boolean; daysRemaining: number; status: string }> {
    const user = await this.getUser(userId);
    if (!user) {
      return { isActive: false, daysRemaining: 0, status: 'expired' };
    }

    const now = new Date();
    
    // Check trial status
    if (user.subscriptionStatus === 'trial' && user.trialEndsAt) {
      const daysRemaining = Math.ceil((user.trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysRemaining > 0) {
        return { isActive: true, daysRemaining, status: 'trial' };
      } else {
        // Trial expired, update status
        await db.update(users)
          .set({ subscriptionStatus: 'expired', updatedAt: new Date() })
          .where(eq(users.id, userId));
        return { isActive: false, daysRemaining: 0, status: 'expired' };
      }
    }

    // Check active subscription
    if (user.subscriptionStatus === 'active' && user.subscriptionEndsAt) {
      const daysRemaining = Math.ceil((user.subscriptionEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (daysRemaining > 0) {
        return { isActive: true, daysRemaining, status: 'active' };
      } else {
        // Subscription expired
        await db.update(users)
          .set({ subscriptionStatus: 'expired', updatedAt: new Date() })
          .where(eq(users.id, userId));
        return { isActive: false, daysRemaining: 0, status: 'expired' };
      }
    }

    return { isActive: false, daysRemaining: 0, status: user.subscriptionStatus || 'expired' };
  }

  // Resource operations
  async createResource(resource: InsertResource): Promise<Resource> {
    const [newResource] = await db
      .insert(resources)
      .values(resource)
      .returning();
    return newResource;
  }

  async getResource(id: string): Promise<Resource | undefined> {
    const [resource] = await db
      .select()
      .from(resources)
      .where(eq(resources.id, id));
    return resource;
  }

  async getResourcesByUser(userId: string, limit = 10): Promise<Resource[]> {
    const userResources = await db
      .select()
      .from(resources)
      .where(eq(resources.createdBy, userId))
      .orderBy(desc(resources.createdAt))
      .limit(limit);

    // Return demo data if no user resources found
    if (userResources.length === 0) {
      return getDemoResourcesByUser(userId).slice(0, limit);
    }

    return userResources;
  }

  async updateResource(id: string, updates: Partial<InsertResource>): Promise<Resource> {
    const [updatedResource] = await db
      .update(resources)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(resources.id, id))
      .returning();
    return updatedResource;
  }

  async deleteResource(id: string): Promise<void> {
    await db.delete(resources).where(eq(resources.id, id));
  }

  async searchResources(query: {
    userId?: string;
    subject?: string;
    type?: string;
    examBoard?: string;
    yearGroup?: string;
    isPublic?: boolean;
  }): Promise<Resource[]> {
    const conditions = [];

    if (query.userId) conditions.push(eq(resources.createdBy, query.userId));
    if (query.subject) conditions.push(eq(resources.subject, query.subject));
    if (query.type) conditions.push(eq(resources.type, query.type as any));
    if (query.examBoard) conditions.push(eq(resources.examBoard, query.examBoard as any));
    if (query.yearGroup) conditions.push(eq(resources.yearGroup, query.yearGroup as any));
    if (query.isPublic !== undefined) conditions.push(eq(resources.isPublic, query.isPublic));

    const dbResources = await db
      .select()
      .from(resources)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(resources.createdAt));

    // If no results and searching by userId, return demo data
    if (dbResources.length === 0 && query.userId) {
      const demoResources = getDemoResourcesByUser(query.userId);

      // Apply filters to demo data
      return demoResources.filter(resource => {
        if (query.subject && resource.subject !== query.subject) return false;
        if (query.type && resource.type !== query.type) return false;
        if (query.examBoard && resource.examBoard !== query.examBoard) return false;
        if (query.yearGroup && resource.yearGroup !== query.yearGroup) return false;
        if (query.isPublic !== undefined && resource.isPublic !== query.isPublic) return false;
        return true;
      });
    }

    return dbResources;
  }

  // Generation history operations
  async createGenerationHistory(history: InsertGenerationHistory): Promise<GenerationHistory> {
    const [newHistory] = await db
      .insert(generationHistory)
      .values(history)
      .returning();
    return newHistory;
  }

  async getGenerationHistoryByUser(userId: string, limit = 20): Promise<GenerationHistory[]> {
    return await db
      .select()
      .from(generationHistory)
      .where(eq(generationHistory.userId, userId))
      .orderBy(desc(generationHistory.createdAt))
      .limit(limit);
  }

  // Analytics operations
  async createAnalyticsEvent(event: InsertAnalytics): Promise<Analytics> {
    const [newEvent] = await db
      .insert(analytics)
      .values(event)
      .returning();
    return newEvent;
  }

  async getUserAnalytics(userId: string, timeframe: 'week' | 'month' | 'term'): Promise<{
    resourcesCreated: number;
    generationsUsed: number;
    resourcesShared: number;
    resourcesByType: Record<string, number>;
  }> {
    const timeframeDays = timeframe === 'week' ? 7 : timeframe === 'month' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - timeframeDays);

    // Count resources created
    const [resourcesCreatedResult] = await db
      .select({ count: count() })
      .from(resources)
      .where(
        and(
          eq(resources.createdBy, userId),
          sql`${resources.createdAt} >= ${startDate}`
        )
      );

    // If no data found, return demo analytics
    if (resourcesCreatedResult.count === 0) {
      return getDemoAnalytics();
    }

    // Count generations used
    const [generationsUsedResult] = await db
      .select({ count: count() })
      .from(generationHistory)
      .where(
        and(
          eq(generationHistory.userId, userId),
          sql`${generationHistory.createdAt} >= ${startDate}`
        )
      );

    // Count resources shared
    const [resourcesSharedResult] = await db
      .select({ count: count() })
      .from(analytics)
      .where(
        and(
          eq(analytics.userId, userId),
          eq(analytics.action, 'shared'),
          sql`${analytics.createdAt} >= ${startDate}`
        )
      );

    // Count resources by type
    const resourcesByTypeResult = await db
      .select({
        type: resources.type,
        count: count()
      })
      .from(resources)
      .where(
        and(
          eq(resources.createdBy, userId),
          sql`${resources.createdAt} >= ${startDate}`
        )
      )
      .groupBy(resources.type);

    const resourcesByType: Record<string, number> = {};
    resourcesByTypeResult.forEach(row => {
      resourcesByType[row.type] = row.count;
    });

    return {
      resourcesCreated: resourcesCreatedResult.count,
      generationsUsed: generationsUsedResult.count,
      resourcesShared: resourcesSharedResult.count,
      resourcesByType,
    };
  }

  // Curriculum planning operations
  async getCurriculumPlans(userId: string): Promise<CurriculumPlan[]> {
    return await db
      .select()
      .from(curriculumPlans)
      .where(eq(curriculumPlans.createdBy, userId))
      .orderBy(desc(curriculumPlans.createdAt));
  }

  async createCurriculumPlan(data: InsertCurriculumPlan): Promise<CurriculumPlan> {
    const [plan] = await db
      .insert(curriculumPlans)
      .values(data)
      .returning();
    return plan;
  }

  async getCurriculumUnits(curriculumPlanId: string): Promise<CurriculumUnit[]> {
    return await db
      .select()
      .from(curriculumUnits)
      .where(eq(curriculumUnits.curriculumPlanId, curriculumPlanId))
      .orderBy(curriculumUnits.sequenceOrder);
  }

  async createCurriculumUnit(data: InsertCurriculumUnit): Promise<CurriculumUnit> {
    const [unit] = await db
      .insert(curriculumUnits)
      .values(data)
      .returning();
    return unit;
  }

  // Planner entry operations
  async getPlannerEntries(userId: string, startDate?: string, endDate?: string): Promise<any[]> {
    let whereConditions = [eq(plannerEntries.userId, userId)];

    if (startDate && endDate) {
      whereConditions.push(
        sql`${plannerEntries.date} >= ${startDate}`,
        sql`${plannerEntries.date} <= ${endDate}`
      );
    }

    return await db
      .select({
        id: plannerEntries.id,
        userId: plannerEntries.userId,
        lessonPlanId: plannerEntries.lessonPlanId,
        className: plannerEntries.className,
        date: plannerEntries.date,
        timeSlot: plannerEntries.timeSlot,
        room: plannerEntries.room,
        notes: plannerEntries.notes,
        prepStatus: plannerEntries.prepStatus,
        createdAt: plannerEntries.createdAt,
        lessonPlan: {
          id: resources.id,
          title: resources.title,
          subject: resources.subject,
          topic: resources.topic
        }
      })
      .from(plannerEntries)
      .leftJoin(resources, eq(plannerEntries.lessonPlanId, resources.id))
      .where(and(...whereConditions))
      .orderBy(plannerEntries.date, plannerEntries.timeSlot);
  }

  async createPlannerEntry(data: any): Promise<any> {
    const [entry] = await db
      .insert(plannerEntries)
      .values(data)
      .returning();
    return entry;
  }

  async updatePlannerEntry(id: string, updates: any, userId: string): Promise<any> {
    const [entry] = await db
      .update(plannerEntries)
      .set(updates)
      .where(and(eq(plannerEntries.id, id), eq(plannerEntries.userId, userId)))
      .returning();
    return entry;
  }

  async deletePlannerEntry(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(plannerEntries)
      .where(and(eq(plannerEntries.id, id), eq(plannerEntries.userId, userId)));
    return (result.rowCount || 0) > 0;
  }

  async getResourcesByType(userId: string, resourceType: string): Promise<Resource[]> {
    return await db
      .select()
      .from(resources)
      .where(and(eq(resources.createdBy, userId), sql`${resources.type} = ${resourceType}`))
      .orderBy(desc(resources.createdAt));
  }

  // Feedback operations
  async createFeedback(data: {
    userId: string;
    type: string;
    message: string;
    email: string;
    userAgent: string;
    path: string;
  }): Promise<Feedback> {
    const [feedback] = await db
      .insert(feedbackTable)
      .values({
        userId: data.userId,
        type: data.type,
        message: data.message,
        email: data.email,
        userAgent: data.userAgent,
        path: data.path,
      })
      .returning();
    return feedback;
  }

  async getAllFeedback(): Promise<Feedback[]> {
    return db.query.feedback.findMany({
      orderBy: desc(feedbackTable.createdAt),
    });
  }

  async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; error?: string }> {
    try {
      // Simple query to verify database connection
      await db.execute(sql`SELECT 1`);
      return { status: 'healthy' };
    } catch (error: any) {
      console.error('Database health check failed:', error);
      // In a real application, you might want to return a more specific error or log it differently
      return { status: 'unhealthy', error: error.message };
    }
  }

  async getUserByStripeCustomerId(customerId: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.stripeCustomerId, customerId));
    return user;
  }

  async updateUserSubscription(userId: string, updates: {
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    subscriptionStatus?: string;
    subscriptionEndsAt?: Date;
  }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }
}

// Use database storage with demo data fallback when DB is unavailable
export const storage = new DatabaseStorage();