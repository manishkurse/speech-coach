import { sqliteTable, text, integer, real, index } from 'drizzle-orm/sqlite-core';
export const reps = sqliteTable('reps', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  prompt: text('prompt').notNull(),
  drillId: text('drill_id'),
  createdAt: text('created_at').notNull(),
  duration: real('duration').notNull(),
  mime: text('mime').notNull(),
  bytes: integer('bytes').notNull(),
  audioKey: text('audio_key').notNull(),
  status: text('status').notNull().default('saved'),
  transcript: text('transcript'),
  words: text('words'),
  metrics: text('metrics'),
  error: text('error'),
  analysisStarted: integer('analysis_started'),
  analysisToken: text('analysis_token'),
}, table => [index('idx_reps_user_created').on(table.userId, table.createdAt)]);

export const baselineAssessments = sqliteTable('baseline_assessments', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  repId: text('rep_id').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  status: text('status').notNull().default('pending'),
  selfReported: text('self_reported').notNull(),
  rubricVersion: text('rubric_version').notNull(),
  model: text('model'),
  responseId: text('response_id'),
  evaluationContext: text('evaluation_context'),
  judgeOutput: text('judge_output'),
  gapProfile: text('gap_profile'),
  error: text('error'),
  startedAt: integer('started_at'),
  analysisToken: text('analysis_token'),
}, table => [
  index('idx_baseline_user_created').on(table.userId, table.createdAt),
  index('idx_baseline_user_rep').on(table.userId, table.repId),
]);

export const communicationProfiles = sqliteTable('communication_profiles', {
  userId: text('user_id').primaryKey(),
  selectedGaps: text('selected_gaps').notNull(),
  freeText: text('free_text').notNull(),
  interpretation: text('interpretation').notNull(),
  model: text('model'),
  responseId: text('response_id'),
  updatedAt: text('updated_at').notNull(),
});

export const drillAssessments = sqliteTable('drill_assessments', {
  repId: text('rep_id').primaryKey(),
  userId: text('user_id').notNull(),
  drillId: text('drill_id').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  status: text('status').notNull().default('pending'),
  rubricVersion: text('rubric_version').notNull(),
  model: text('model'),
  audioModel: text('audio_model'),
  evaluationContext: text('evaluation_context'),
  result: text('result'),
  error: text('error'),
  startedAt: integer('started_at'),
  analysisToken: text('analysis_token'),
}, table => [index('idx_drill_assessments_user_created').on(table.userId, table.createdAt)]);
