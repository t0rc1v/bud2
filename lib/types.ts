import { z } from "zod";

export const UserRoleEnum = z.enum(["admin", "teacher", "student"]);
export type UserRole = z.infer<typeof UserRoleEnum>;

export const ResourceTypeEnum = z.enum(["notes", "video", "audio", "image"]);
export type ResourceType = z.infer<typeof ResourceTypeEnum>;

export const LevelEnum = z.enum([
  "elementary",
  "middle_school",
  "junior_high",
  "high_school",
  "higher_education",
]);
export type Level = z.infer<typeof LevelEnum>;

export const createGradeSchema = z.object({
  gradeNumber: z.number().min(1).max(20),
  title: z.string().min(1).max(100),
  order: z.number().min(0),
  color: z.string().min(1).max(100),
  level: LevelEnum,
  isActive: z.boolean().default(true),
});
export type CreateGradeInput = z.infer<typeof createGradeSchema>;

export const updateGradeSchema = createGradeSchema.partial().extend({
  id: z.string().uuid(),
});
export type UpdateGradeInput = z.infer<typeof updateGradeSchema>;

export const createSubjectSchema = z.object({
  gradeId: z.string().uuid(),
  name: z.string().min(1).max(100),
  icon: z.string().min(1).max(50),
  color: z.string().min(1).max(100),
  isActive: z.boolean().default(true),
});
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;

export const updateSubjectSchema = createSubjectSchema.partial().extend({
  id: z.string().uuid(),
});
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;

export const createTopicSchema = z.object({
  subjectId: z.string().uuid(),
  title: z.string().min(1).max(255),
  order: z.number().min(0),
  isActive: z.boolean().default(true),
});
export type CreateTopicInput = z.infer<typeof createTopicSchema>;

export const updateTopicSchema = createTopicSchema.partial().extend({
  id: z.string().uuid(),
});
export type UpdateTopicInput = z.infer<typeof updateTopicSchema>;

export const createResourceSchema = z.object({
  subjectId: z.string().uuid(),
  topicId: z.string().uuid().optional(),
  title: z.string().min(1).max(255),
  description: z.string().min(1),
  type: ResourceTypeEnum,
  url: z.string().url(),
  thumbnailUrl: z.union([z.string().url(), z.literal("")]).optional().or(z.literal(undefined)),
  uploadthingKey: z.string().min(1),
  metadata: z.record(z.string(), z.any()).optional(),
  isActive: z.boolean().default(true),
});
export type CreateResourceInput = z.infer<typeof createResourceSchema>;

export const updateResourceSchema = createResourceSchema.partial().extend({
  id: z.string().uuid(),
});
export type UpdateResourceInput = z.infer<typeof updateResourceSchema>;

export interface Grade {
  id: string;
  gradeNumber: number;
  title: string;
  order: number;
  color: string;
  level: Level;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subject {
  id: string;
  gradeId: string;
  name: string;
  icon: string;
  color: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  grade?: Grade;
}

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  subject?: Subject;
}

export interface Resource {
  id: string;
  subjectId: string;
  topicId: string | null;
  title: string;
  description: string;
  type: ResourceType;
  url: string;
  thumbnailUrl: string | null;
  uploadthingKey: string;
  metadata: Record<string, any> | null;
  isActive: boolean;
  createdAt: Date;
  subject?: Subject;
  topic?: Topic | null;
}

export interface User {
  id: string;
  userId: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
