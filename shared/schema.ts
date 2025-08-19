import { sqliteTable, text, integer, real, blob } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// User model
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
  avatarUrl: text("avatar_url"),
  provider: text("provider").default("local"), // "local", "google", "apple"
  providerId: text("provider_id"), // Store external provider user ID
  verified: integer("verified", { mode: 'boolean' }).default(false), // E-posta doğrulama durumu
  verificationToken: text("verification_token"), // E-posta doğrulama token'ı
  verificationTokenExpires: integer("verification_token_expires", { mode: 'timestamp' }), // Token geçerlilik süresi
  coins: integer("coins").default(0).notNull(), // City game coin sistemi
  xp: integer("xp").default(0).notNull(), // Total Experience points (heç vaxt sıfırlanmır)
  currentAgeXp: integer("current_age_xp").default(0).notNull(), // Cari çağın XP-si (yeni çağda sıfırlanır)
  currentAge: text("current_age").default("primitive").notNull(), // Cari çağ (primitive, ancient, etc.)
  selectedCivilization: text("selected_civilization"), // Seçilen mədəniyyət (egypt, rome, china)
  createdAt: integer("created_at", { mode: 'timestamp' }),
});

// Topic model with parent-child relationship support
export const topics = sqliteTable("topics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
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
export const flashcards = sqliteTable("flashcards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  questionImageUrl: text("question_image_url"), // Soru için resim URL'si
  answerImageUrl: text("answer_image_url"), // Cevap için resim URL'si
  questionLink: text("question_link"), // Soru için link
  answerLink: text("answer_link"), // Cevap için link
  hasMedia: integer("has_media", { mode: 'boolean' }).default(false).notNull(), // Medya içeriği var mı?
  topicId: integer("topic_id").notNull(),
  userId: integer("user_id").notNull(),
  isPublic: integer("is_public", { mode: 'boolean' }).default(false).notNull(),
  likes: integer("likes").default(0).notNull(),
  saves: integer("saves").default(0).notNull(),
  // Spaced repetition fields
  difficulty: text("difficulty").default("new").notNull(), // 'new', 'easy', 'medium', 'hard'
  nextReviewDate: integer("next_review_date", { mode: 'timestamp' }), // When to review this card next
  streak: integer("streak").default(0).notNull(), // How many consecutive times card was marked easy
  reviewCount: integer("review_count").default(0).notNull(), // Total number of reviews
  lastReviewed: integer("last_reviewed", { mode: 'timestamp' }), // When the card was last reviewed
  hardCount: integer("hard_count").default(0).notNull(), // Count of times marked as hard (ALL TIME)
  mediumCount: integer("medium_count").default(0).notNull(), // Count of times marked as medium (ALL TIME)
  easyCount: integer("easy_count").default(0).notNull(), // Count of times marked as easy (ALL TIME)
  // Last session counts for spaced repetition algorithm
  lastSessionHardCount: integer("last_session_hard_count").default(0).notNull(), // Last session hard count
  lastSessionMediumCount: integer("last_session_medium_count").default(0).notNull(), // Last session medium count
  lastSessionEasyCount: integer("last_session_easy_count").default(0).notNull(), // Last session easy count
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// User unlocked features table - City game kartları üçün
export const userUnlockedFeatures = sqliteTable("user_unlocked_features", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  featureId: text("feature_id").notNull(), // 'gathering', 'cave', 'tools', 'hunt', 'agriculture', etc.
  xpReward: integer("xp_reward").notNull(), // Bu kart üçün alınan XP
  unlockedAt: integer("unlocked_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Define relations for user unlocked features
export const userUnlockedFeaturesRelations = relations(userUnlockedFeatures, ({ one }) => ({
  user: one(users, {
    fields: [userUnlockedFeatures.userId],
    references: [users.id],
  }),
}));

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
export const focusSessions = sqliteTable("focus_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  duration: integer("duration").notNull(), // in minutes
  completedAt: integer("completed_at", { mode: 'timestamp' }).notNull(),
  flashcardIds: blob("flashcard_ids").default(null), // Array of flashcard IDs used in the session (boş array default)
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Define relations for focus sessions
export const focusSessionsRelations = relations(focusSessions, ({ one }) => ({
  user: one(users, {
    fields: [focusSessions.userId],
    references: [users.id],
  }),
}));

// Mood tracker model
export const moodEntries = sqliteTable("mood_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  date: integer("date", { mode: 'timestamp' }).notNull(),
  mood: text("mood").notNull(), // 'great', 'good', 'okay', 'bad', 'terrible'
  emoji: text("emoji").notNull(), // The emoji representation of the mood 😄, 🙂, 😐, 😟, 😭
  notes: text("notes"), // Optional notes about the mood
  studyDuration: integer("study_duration"), // Optional study duration in minutes for that day
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Define relations for mood entries
export const moodEntriesRelations = relations(moodEntries, ({ one }) => ({
  user: one(users, {
    fields: [moodEntries.userId],
    references: [users.id],
  }),
}));

// Ülkeler tablosu
export const countries = sqliteTable("countries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(), // ISO ülke kodu (TR, US, vb.)
  name: text("name").notNull(), // Ülke adı (Türkiye, ABD, vb.)
  flagUrl: text("flag_url"), // Ülke bayrağı URL'si
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Kullanıcı-Ülke ilişkisi (çok-çok) - Bir kullanıcı birden fazla ülke seçebilir
export const userCountries = sqliteTable("user_countries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  countryId: integer("country_id").notNull(),
  isPrimary: integer("is_primary", { mode: 'boolean' }).default(false), // Bu kullanıcının ana ülkesi mi?
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Define relations for user countries
export const userCountriesRelations = relations(userCountries, ({ one }) => ({
  user: one(users, {
    fields: [userCountries.userId],
    references: [users.id],
  }),
  country: one(countries, {
    fields: [userCountries.countryId],
    references: [countries.id],
  }),
}));

// Kişisel Notlar
export const notes = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  topicId: integer("topic_id"), // İsteğe bağlı olarak bir konuyla ilişkilendirilebilir
  isPublic: integer("is_public", { mode: 'boolean' }).default(false), // Not paylaşıma açık mı?
  imageUrl: text("image_url"), // Not için opsiyonel görsel
  tags: text("tags"), // Etiketler (comma-separated string)
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Sosyal paylaşımlar (gönderiler)
export const posts = sqliteTable("posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // "note", "stats", "image" vb.
  title: text("title"),
  content: text("content"),
  imageUrl: text("image_url"),
  likeCount: integer("like_count").default(0),
  commentCount: integer("comment_count").default(0),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Yorumlar
export const comments = sqliteTable("comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  postId: integer("post_id").notNull(),
  content: text("content").notNull(),
  likeCount: integer("like_count").default(0),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Sosyal ilişkiler - Takip sistemi
export const follows = sqliteTable("follows", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  followerId: integer("follower_id").notNull(), // Takip eden kullanıcı ID'si
  followedId: integer("followed_id").notNull(), // Takip edilen kullanıcı ID'si
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Paylaşılan konular
export const sharedTopics = sqliteTable("shared_topics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  topicId: integer("topic_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  cardCount: integer("card_count"), // null means all cards
  includeSubtopics: integer("include_subtopics", { mode: 'boolean' }).default(true),
  imageUrl: text("image_url"), // Resim URL'si
  likes: integer("likes").default(0), // Beğeni sayısı
  saves: integer("saves").default(0), // Kaydetme sayısı
  views: integer("views").default(0), // Görüntülenme sayısı
  downloads: integer("downloads").default(0), // İndirme sayısı
  studyCount: integer("study_count").default(0), // Çalışma sayısı
  likeCount: integer("like_count").default(0),
  downloadCount: integer("download_count").default(0),
  isActive: integer("is_active", { mode: 'boolean' }).default(true),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(new Date()).notNull(),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(new Date()).notNull(),
});

// Likes table for shared topics
export const sharedTopicLikes = sqliteTable("shared_topic_likes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  sharedTopicId: integer("shared_topic_id").notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Saves table for shared topics
export const sharedTopicSaves = sqliteTable("shared_topic_saves", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  sharedTopicId: integer("shared_topic_id").notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Views table for shared topics
export const sharedTopicViews = sqliteTable("shared_topic_views", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  sharedTopicId: integer("shared_topic_id").notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Study sessions table - tracks who studied which shared topic
export const sharedTopicStudies = sqliteTable("shared_topic_studies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  sharedTopicId: integer("shared_topic_id").notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Notifications table
export const notifications = sqliteTable("notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  fromUserId: integer("from_user_id").notNull(),
  type: text("type").notNull(), // "like", "comment", "follow", "mention"
  entityType: text("entity_type").notNull(), // "post", "comment", "user"
  entityId: integer("entity_id").notNull(),
  message: text("message").notNull(),
  read: integer("read", { mode: 'boolean' }).default(false).notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Kullanıcı etkileşimleri (beğeniler, favoriler, paylaşımlar)
export const interactions = sqliteTable("interactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(), // İşlemi yapan kullanıcı
  type: text("type").notNull(), // "like", "save", "share"
  contentType: text("content_type").notNull(), // "flashcard", "topic", "note"
  contentId: integer("content_id").notNull(), // İlgili içeriğin ID'si
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Şehir inşa sistemi tablosu
export const city = sqliteTable("city", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().unique(), // Her kullanıcının bir şehri olabilir
  grid: blob("grid").notNull(), // JSON olarak saklanacak şehir grid verileri
  coins: integer("coins").default(1000).notNull(), // Kullanıcının para birimi
  xp: integer("xp").default(0).notNull(), // Kullanıcının XP'si
  era: text("era").default("primitive").notNull(), // Kullanıcının çağı
  createdAt: integer("created_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(Date.now()).notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  displayName: true,
  avatarUrl: true,
  provider: true,
  providerId: true,
  verified: true,
  verificationToken: true,
  verificationTokenExpires: true,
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

export const insertUserUnlockedFeatureSchema = createInsertSchema(userUnlockedFeatures).pick({
  userId: true,
  featureId: true,
  xpReward: true,
});

// Insert schema for mood entries
export const insertMoodEntrySchema = createInsertSchema(moodEntries).pick({
  userId: true,
  date: true,
  mood: true,
  emoji: true,
  notes: true,
  studyDuration: true,
});

// Insert schema for new tables
export const insertNoteSchema = createInsertSchema(notes).pick({
  userId: true,
  title: true,
  content: true,
  topicId: true,
  isPublic: true,
  imageUrl: true,
  tags: true,
});

export const insertPostSchema = createInsertSchema(posts).pick({
  userId: true,
  type: true,
  title: true,
  content: true,
  imageUrl: true,
  contentReferenceId: true,
  contentReferenceType: true,
});

export const insertCommentSchema = createInsertSchema(comments).pick({
  userId: true,
  postId: true,
  content: true,
});

export const insertCountrySchema = createInsertSchema(countries).pick({
  code: true,
  name: true,
  flagUrl: true,
});

export const insertUserCountrySchema = createInsertSchema(userCountries).pick({
  userId: true,
  countryId: true,
  isPrimary: true,
});

export const insertFollowSchema = createInsertSchema(follows).pick({
  followerId: true,
  followedId: true,
});

export const insertInteractionSchema = createInsertSchema(interactions).pick({
  userId: true,
  type: true,
  contentType: true,
  contentId: true,
});

// Şehir insert schema
export const insertCitySchema = createInsertSchema(city).pick({
  userId: true,
  grid: true,
  coins: true,
  xp: true,
  era: true,
});

// Paylaşılan konular insert schema
export const insertSharedTopicSchema = createInsertSchema(sharedTopics).pick({
  userId: true,
  topicId: true,
  title: true,
  description: true,
  cardCount: true,
  imageUrl: true,
  includeSubtopics: true,
});

export const insertSharedTopicLikeSchema = createInsertSchema(sharedTopicLikes);
export const insertSharedTopicSaveSchema = createInsertSchema(sharedTopicSaves);
export const insertSharedTopicViewSchema = createInsertSchema(sharedTopicViews);
export const insertSharedTopicStudySchema = createInsertSchema(sharedTopicStudies);
export const insertNotificationSchema = createInsertSchema(notifications);

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Topic = typeof topics.$inferSelect;
export type InsertTopic = z.infer<typeof insertTopicSchema>;

export type Flashcard = typeof flashcards.$inferSelect;
export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;

export type FocusSession = typeof focusSessions.$inferSelect;
export type InsertFocusSession = z.infer<typeof insertFocusSessionSchema>;

export type UserUnlockedFeature = typeof userUnlockedFeatures.$inferSelect;
export type InsertUserUnlockedFeature = z.infer<typeof insertUserUnlockedFeatureSchema>;

export type MoodEntry = typeof moodEntries.$inferSelect;
export type InsertMoodEntry = z.infer<typeof insertMoodEntrySchema>;

export type Country = typeof countries.$inferSelect;
export type InsertCountry = z.infer<typeof insertCountrySchema>;

export type UserCountry = typeof userCountries.$inferSelect;
export type InsertUserCountry = z.infer<typeof insertUserCountrySchema>;

export type Follow = typeof follows.$inferSelect;
export type InsertFollow = z.infer<typeof insertFollowSchema>;

export type Interaction = typeof interactions.$inferSelect;
export type InsertInteraction = z.infer<typeof insertInteractionSchema>;

export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;

export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;



export type City = typeof city.$inferSelect;
export type InsertCity = z.infer<typeof insertCitySchema>;

export type SharedTopic = typeof sharedTopics.$inferSelect;
export type InsertSharedTopic = z.infer<typeof insertSharedTopicSchema>;

export type SharedTopicStudy = typeof sharedTopicStudies.$inferSelect;
export type InsertSharedTopicStudy = z.infer<typeof insertSharedTopicStudySchema>;
