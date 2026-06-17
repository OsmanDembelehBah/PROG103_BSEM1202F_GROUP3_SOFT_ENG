import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const learningRecordsTable = pgTable("learning_records", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull().default("course"),
  status: text("status").notNull().default("in-progress"),
  progress: integer("progress").notNull().default(0),
  totalUnits: integer("total_units"),
  completedUnits: integer("completed_units"),
  notes: text("notes"),
  dueDate: text("due_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertLearningRecordSchema = createInsertSchema(learningRecordsTable).omit({ id: true, createdAt: true });
export type InsertLearningRecord = z.infer<typeof insertLearningRecordSchema>;
export type LearningRecord = typeof learningRecordsTable.$inferSelect;
