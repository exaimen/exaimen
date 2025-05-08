import { pgTable, text, serial, integer, boolean, timestamp, jsonb, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// User model
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
  avatarUrl: text("avatar_url"),
  provider: text("provider").default("local"), // "local", "google", "apple"
  providerId: text("provider_id"), // Store external provider user ID
});

// Topic model with parent-child relationship support
export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  color: text("color").notNull(),
  userId: integer("user_id").notNull(),
  parentId: integer("parent_id"), // NULL means it's a root topic
  path: text("path"), // Stores the full path for easy querying (e.g., "History/Ancient/Greek")
});

// Define relations for topics
export const topicsRelations = relations(topics, ({ one, many }) => ({
  parent: one(topics, {
    fields: [topics.parentId],
    references: [topics.id],
  }),
  children: many(topics),
  user: one(users, {
    fields: [topics.userId],
    references: [users.id],
  }),
  flashcards: many(flashcards),
}));

// Flashcard model with spaced repetition fields and media support
export const flashcards = pgTable("flashcards", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  questionImageUrl: text("question_image_url"), // Soru için resim URL'si
  answerImageUrl: text("answer_image_url"), // Cevap için resim URL'si
  questionLink: text("question_link"), // Soru için link
  answerLink: text("answer_link"), // Cevap için link
  hasMedia: boolean("has_media").default(false).notNull(), // Medya içeriği var mı?
  topicId: integer("topic_id").notNull(),
  userId: integer("user_id").notNull(),
  isPublic: boolean("is_public").default(false).notNull(),
  likes: integer("likes").default(0).notNull(),
  saves: integer("saves").default(0).notNull(),
  // Spaced repetition fields
  difficulty: text("difficulty").default("new").notNull(), // 'new', 'easy', 'medium', 'hard'
  nextReviewDate: timestamp("next_review_date"), // When to review this card next
  streak: integer("streak").default(0).notNull(), // How many consecutive times card was marked easy
  reviewCount: integer("review_count").default(0).notNull(), // Total number of reviews
  lastReviewed: timestamp("last_reviewed"), // When the card was last reviewed
  hardCount: integer("hard_count").default(0).notNull(), // Count of times marked as hard
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Define relations for flashcards
export const flashcardsRelations = relations(flashcards, ({ one }) => ({
  topic: one(topics, {
    fields: [flashcards.topicId],
    references: [topics.id],
  }),
  user: one(users, {
    fields: [flashcards.userId],
    references: [users.id],
  }),
}));

// Focus session model
export const focusSessions = pgTable("focus_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  duration: integer("duration").notNull(), // in minutes
  completedAt: timestamp("completed_at").notNull(),
  flashcardIds: jsonb("flashcard_ids").notNull(), // Array of flashcard IDs used in the session
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Define relations for focus sessions
export const focusSessionsRelations = relations(focusSessions, ({ one }) => ({
  user: one(users, {
    fields: [focusSessions.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  displayName: true,
  avatarUrl: true,
  provider: true,
  providerId: true,
});

export const insertTopicSchema = createInsertSchema(topics).pick({
  name: true,
  color: true,
  userId: true,
  parentId: true,
  path: true,
});

export const insertFlashcardSchema = createInsertSchema(flashcards).pick({
  question: true,
  answer: true,
  questionImageUrl: true,
  answerImageUrl: true,
  questionLink: true,
  answerLink: true,
  hasMedia: true,
  topicId: true,
  userId: true,
  isPublic: true,
});

export const insertFocusSessionSchema = createInsertSchema(focusSessions).pick({
  userId: true,
  duration: true,
  completedAt: true,
  flashcardIds: true,
});

// Mood tracker model
export const moodEntries = pgTable("mood_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  date: date("date").notNull(),
  mood: text("mood").notNull(), // 'great', 'good', 'okay', 'bad', 'terrible'
  emoji: text("emoji").notNull(), // The emoji representation of the mood 😄, 🙂, 😐, 😟, 😭
  notes: text("notes"), // Optional notes about the mood
  studyDuration: integer("study_duration"), // Optional study duration in minutes for that day
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Define relations for mood entries
export const moodEntriesRelations = relations(moodEntries, ({ one }) => ({
  user: one(users, {
    fields: [moodEntries.userId],
    references: [users.id],
  }),
}));

// Insert schema for mood entries
export const insertMoodEntrySchema = createInsertSchema(moodEntries).pick({
  userId: true,
  date: true,
  mood: true,
  emoji: true,
  notes: true,
  studyDuration: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Topic = typeof topics.$inferSelect;
export type InsertTopic = z.infer<typeof insertTopicSchema>;

export type Flashcard = typeof flashcards.$inferSelect;
export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;

export type FocusSession = typeof focusSessions.$inferSelect;
export type InsertFocusSession = z.infer<typeof insertFocusSessionSchema>;

export type MoodEntry = typeof moodEntries.$inferSelect;
export type InsertMoodEntry = z.infer<typeof insertMoodEntrySchema>;
