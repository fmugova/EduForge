import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  subject: varchar("subject"),
  school: varchar("school"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Exam boards enum - UK focused with specifications
export const examBoardEnum = pgEnum("exam_board", ["AQA", "Edexcel", "OCR", "WJEC", "CCEA", "CIE", "IB"]);

// Resource types enum - Enhanced for UK curriculum
export const resourceTypeEnum = pgEnum("resource_type", [
  "presentation", 
  "worksheet", 
  "quiz", 
  "exam_paper", 
  "lesson_plan",
  "assessment",
  "gcse_practice",
  "a_level_practice",
  "revision_guide",
  "interactive_lesson",
  "long_term_plan",
  "medium_term_plan",
  "curriculum_sequence"
]);

// Year groups enum
export const yearGroupEnum = pgEnum("year_group", [
  "Year 7", "Year 8", "Year 9", "Year 10", "Year 11", "Year 12", "Year 13"
]);

// Resources table
export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  content: text("content"), // Generated content or file path
  type: resourceTypeEnum("type").notNull(),
  subject: varchar("subject").notNull(),
  examBoard: examBoardEnum("exam_board"),
  yearGroup: yearGroupEnum("year_group"),
  topic: text("topic"),
  learningObjectives: text("learning_objectives").array(),
  priorKnowledge: text("prior_knowledge").array(),
  isPublic: boolean("is_public").default(false),
  fileUrl: varchar("file_url"), // Object storage URL
  metadata: jsonb("metadata"), // Additional resource-specific data
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Generation history table
export const generationHistory = pgTable("generation_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceId: varchar("resource_id").references(() => resources.id),
  prompt: text("prompt").notNull(),
  parameters: jsonb("parameters"), // Generation parameters used
  tokensUsed: integer("tokens_used"),
  generationTime: integer("generation_time"), // in milliseconds
  userId: varchar("user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Analytics table for tracking usage
export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  resourceId: varchar("resource_id").references(() => resources.id),
  action: varchar("action").notNull(), // created, viewed, downloaded, shared
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  resources: many(resources),
  generationHistory: many(generationHistory),
  analytics: many(analytics),
}));

export const resourcesRelations = relations(resources, ({ one, many }) => ({
  creator: one(users, {
    fields: [resources.createdBy],
    references: [users.id],
  }),
  generationHistory: many(generationHistory),
  analytics: many(analytics),
}));

export const generationHistoryRelations = relations(generationHistory, ({ one }) => ({
  resource: one(resources, {
    fields: [generationHistory.resourceId],
    references: [resources.id],
  }),
  user: one(users, {
    fields: [generationHistory.userId],
    references: [users.id],
  }),
}));

export const analyticsRelations = relations(analytics, ({ one }) => ({
  user: one(users, {
    fields: [analytics.userId],
    references: [users.id],
  }),
  resource: one(resources, {
    fields: [analytics.resourceId],
    references: [resources.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGenerationHistorySchema = createInsertSchema(generationHistory).omit({
  id: true,
  createdAt: true,
});

export const insertAnalyticsSchema = createInsertSchema(analytics).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Curriculum planning tables
export const curriculumPlans = pgTable("curriculum_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  subject: varchar("subject").notNull(),
  examBoard: examBoardEnum("exam_board").notNull(),
  yearGroups: varchar("year_groups").array().notNull(), // e.g., ["Year 10", "Year 11"]
  curriculumDuration: varchar("curriculum_duration").notNull(), // "2_year_gcse", "3_year_gcse", "5_year_curriculum"
  lessonsPerWeek: integer("lessons_per_week").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  termStructure: jsonb("term_structure"), // {"autumn": {"start": "2024-09-01", "end": "2024-12-20"}, ...}
  totalLessons: integer("total_lessons"),
  bigIdeas: text("big_ideas").array(), // Key concepts that run through the curriculum
  assessmentSchedule: jsonb("assessment_schedule"), // When major assessments occur
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const curriculumUnits = pgTable("curriculum_units", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  curriculumPlanId: varchar("curriculum_plan_id").references(() => curriculumPlans.id).notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  yearGroup: varchar("year_group").notNull(),
  term: varchar("term").notNull(), // "autumn_1", "spring_2", etc.
  sequenceOrder: integer("sequence_order").notNull(),
  estimatedLessons: integer("estimated_lessons").notNull(),
  startWeek: integer("start_week"),
  endWeek: integer("end_week"),
  learningObjectives: text("learning_objectives").array().notNull(),
  keyVocabulary: text("key_vocabulary").array(),
  priorKnowledge: text("prior_knowledge").array(),
  futureLinks: text("future_links").array(),
  assessmentType: varchar("assessment_type"), // "formative", "summative", "mock_exam"
  resources: jsonb("resources"), // Links to generated resources
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const lessonPlans = pgTable("lesson_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  unitId: varchar("unit_id").references(() => curriculumUnits.id),
  curriculumPlanId: varchar("curriculum_plan_id").references(() => curriculumPlans.id),
  title: varchar("title").notNull(),
  lessonNumber: integer("lesson_number").notNull(),
  duration: integer("duration").notNull(), // in minutes
  learningObjectives: text("learning_objectives").array().notNull(),
  starterActivity: text("starter_activity"),
  mainActivities: jsonb("main_activities"), // Structured lesson activities
  plenaryActivity: text("plenary_activity"),
  differentiation: jsonb("differentiation"), // Foundation, core, extension
  resources: text("resources").array(),
  homework: text("homework"),
  assessment: text("assessment"),
  safeguarding: text("safeguarding"),
  crossCurricular: text("cross_curricular").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type CurriculumPlan = typeof curriculumPlans.$inferSelect;
export type InsertCurriculumPlan = typeof curriculumPlans.$inferInsert;
export type CurriculumUnit = typeof curriculumUnits.$inferSelect;
export type InsertCurriculumUnit = typeof curriculumUnits.$inferInsert;
export type LessonPlan = typeof lessonPlans.$inferSelect;
export type InsertLessonPlan = typeof lessonPlans.$inferInsert;
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resources.$inferSelect;
export type InsertGenerationHistory = z.infer<typeof insertGenerationHistorySchema>;
export type GenerationHistory = typeof generationHistory.$inferSelect;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type Analytics = typeof analytics.$inferSelect;
