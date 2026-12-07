import { z } from "zod";
import { UserIdSchema } from "@/modules/study/domain";

export const InstitutionIdSchema = z.string().uuid();
export type InstitutionId = z.infer<typeof InstitutionIdSchema>;

export const InstitutionStatusSchema = z.enum(["pending", "active", "suspended", "rejected"]);
export type InstitutionStatus = z.infer<typeof InstitutionStatusSchema>;

export const MembershipRoleSchema = z.enum(["student", "institution_admin", "academic_moderator"]);
export type MembershipRole = z.infer<typeof MembershipRoleSchema>;

export const MembershipStatusSchema = z.enum(["pending", "verified", "rejected", "suspended"]);
export type MembershipStatus = z.infer<typeof MembershipStatusSchema>;

export const InstitutionSchema = z.object({
  id: InstitutionIdSchema,
  slug: z.string().min(2).max(60),
  name: z.string().min(2).max(160),
  shortName: z.string().max(60).nullable(),
  description: z.string().max(500).nullable(),
  logoUrl: z.string().url().max(500).nullable(),
  primaryColor: z.string().max(20),
  secondaryColor: z.string().max(20),
  accentColor: z.string().max(20),
  welcomeMessage: z.string().max(240).nullable(),
  status: InstitutionStatusSchema,
  isDemo: z.boolean(),
});
export type Institution = z.infer<typeof InstitutionSchema>;

export const InstitutionMembershipSchema = z.object({
  id: z.string().uuid(),
  institutionId: InstitutionIdSchema,
  userId: UserIdSchema,
  role: MembershipRoleSchema,
  status: MembershipStatusSchema,
  isActive: z.boolean(),
  faculty: z.string().max(120).nullable(),
  department: z.string().max(120).nullable(),
  programme: z.string().max(120).nullable(),
  academicLevel: z.string().max(40).nullable(),
  academicYear: z.string().max(40).nullable(),
  semester: z.string().max(40).nullable(),
});
export type InstitutionMembership = z.infer<typeof InstitutionMembershipSchema>;

export const CreateInstitutionInputSchema = z.object({
  actorId: UserIdSchema,
  actorEmail: z.string().email().optional().default(""),
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  shortName: z.string().trim().max(60).optional(),
  isDemo: z.boolean().default(false),
});
export type CreateInstitutionInput = z.infer<typeof CreateInstitutionInputSchema>;

export const SetInstitutionStatusInputSchema = z.object({
  actorId: UserIdSchema,
  actorEmail: z.string().email().optional().default(""),
  institutionId: InstitutionIdSchema,
  status: InstitutionStatusSchema,
});
export type SetInstitutionStatusInput = z.infer<typeof SetInstitutionStatusInputSchema>;

export const AssignInstitutionAdminInputSchema = z.object({
  actorId: UserIdSchema,
  actorEmail: z.string().email().optional().default(""),
  institutionId: InstitutionIdSchema,
  userId: UserIdSchema,
});
export type AssignInstitutionAdminInput = z.infer<typeof AssignInstitutionAdminInputSchema>;

export const JoinInstitutionInputSchema = z.object({
  userId: UserIdSchema,
  institutionId: InstitutionIdSchema,
});
export type JoinInstitutionInput = z.infer<typeof JoinInstitutionInputSchema>;

export const UpdateAcademicProfileInputSchema = z.object({
  userId: UserIdSchema,
  institutionId: InstitutionIdSchema,
  faculty: z.string().trim().max(120).optional(),
  department: z.string().trim().max(120).optional(),
  programme: z.string().trim().max(120).optional(),
  academicLevel: z.string().trim().max(40).optional(),
  academicYear: z.string().trim().max(40).optional(),
  semester: z.string().trim().max(40).optional(),
});
export type UpdateAcademicProfileInput = z.infer<typeof UpdateAcademicProfileInputSchema>;

export const SetMembershipStatusInputSchema = z.object({
  actorId: UserIdSchema,
  actorEmail: z.string().email().optional().default(""),
  institutionId: InstitutionIdSchema,
  userId: UserIdSchema,
  status: MembershipStatusSchema,
});
export type SetMembershipStatusInput = z.infer<typeof SetMembershipStatusInputSchema>;

export const AcademicUnitSchema = z.object({
  id: z.string().uuid(),
  institutionId: InstitutionIdSchema,
  name: z.string().min(2).max(160),
  facultyId: z.string().uuid().nullable().optional(),
  departmentId: z.string().uuid().nullable().optional(),
});
export type AcademicUnit = z.infer<typeof AcademicUnitSchema>;

export const CreateAcademicUnitInputSchema = z.object({
  actorId: UserIdSchema,
  actorEmail: z.string().email().optional().default(""),
  institutionId: InstitutionIdSchema,
  kind: z.enum(["faculty", "department", "programme"]),
  name: z.string().trim().min(2).max(160),
  facultyId: z.string().uuid().optional(),
  departmentId: z.string().uuid().optional(),
});
export type CreateAcademicUnitInput = z.infer<typeof CreateAcademicUnitInputSchema>;

export interface InstitutionRepository {
  listActiveInstitutions(): Promise<readonly Institution[]>;
  listAllInstitutions(): Promise<readonly Institution[]>;
  getById(id: InstitutionId): Promise<Institution | null>;
  create(input: { name: string; slug: string; shortName: string | null; isDemo: boolean; createdBy: string }): Promise<Institution>;
  setStatus(input: { institutionId: InstitutionId; status: InstitutionStatus }): Promise<Institution | null>;
  upsertMembership(input: { institutionId: InstitutionId; userId: string; role: MembershipRole; status: MembershipStatus; isActive: boolean }): Promise<InstitutionMembership>;
  getMembership(institutionId: InstitutionId, userId: string): Promise<InstitutionMembership | null>;
  listMembershipsForUser(userId: string): Promise<readonly InstitutionMembership[]>;
  listMembershipsByInstitution(institutionId: InstitutionId): Promise<readonly InstitutionMembership[]>;
  setMembershipStatus(input: { institutionId: InstitutionId; userId: string; status: MembershipStatus }): Promise<InstitutionMembership | null>;
  listFaculties(institutionId: InstitutionId): Promise<readonly AcademicUnit[]>;
  listDepartments(institutionId: InstitutionId): Promise<readonly AcademicUnit[]>;
  listProgrammes(institutionId: InstitutionId): Promise<readonly AcademicUnit[]>;
  createFaculty(input: { institutionId: InstitutionId; name: string }): Promise<AcademicUnit>;
  createDepartment(input: { institutionId: InstitutionId; facultyId: string | null; name: string }): Promise<AcademicUnit>;
  createProgramme(input: { institutionId: InstitutionId; departmentId: string | null; name: string }): Promise<AcademicUnit>;
  setActiveInstitution(userId: string, institutionId: InstitutionId | null): Promise<void>;
  setAccountType(userId: string, accountType: 'student' | 'independent'): Promise<void>;
  getActiveInstitutionForUser(userId: string): Promise<Institution | null>;
  updateAcademicProfile(input: UpdateAcademicProfileInput): Promise<InstitutionMembership | null>;
  createAudit(input: { actorId: string; institutionId: string | null; action: string; targetType: string; targetId: string; detail?: Record<string, unknown> }): Promise<void>;
}
