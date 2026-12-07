import {
  AssignInstitutionAdminInputSchema,
  CreateInstitutionInputSchema,
  JoinInstitutionInputSchema,
  SetInstitutionStatusInputSchema,
  UpdateAcademicProfileInputSchema,
  type Institution,
  type InstitutionMembership,
  type InstitutionRepository,
} from "@/modules/institution/domain";
import { InstitutionAuthorizationError, InstitutionConflictError, InstitutionNotFoundError } from "@/modules/institution/errors";

type PlatformAdminChecker = (user: { id: string; email: string }) => boolean | Promise<boolean>;

export class InstitutionService {
  constructor(
    private readonly repository: InstitutionRepository,
    private readonly isPlatformAdmin: PlatformAdminChecker,
  ) {}

  async listActiveInstitutions(): Promise<readonly Institution[]> {
    return this.repository.listActiveInstitutions();
  }

  async listAllInstitutions(actor: { id: string; email: string }): Promise<readonly Institution[]> {
    await this.requirePlatformAdmin(actor);
    return this.repository.listAllInstitutions();
  }

  async getActiveInstitutionForUser(userId: string): Promise<Institution | null> {
    try {
      return await this.repository.getActiveInstitutionForUser(userId);
    } catch {
      return null; // migration not applied yet / DB unavailable
    }
  }

  async listMembershipsForUser(userId: string): Promise<readonly InstitutionMembership[]> {
    return this.repository.listMembershipsForUser(userId);
  }

  async createInstitution(input: unknown): Promise<Institution> {
    const parsed = CreateInstitutionInputSchema.parse(input);
    await this.requirePlatformAdmin({ id: parsed.actorId, email: parsed.actorEmail ?? '' });
    try {
      const institution = await this.repository.create({
        name: parsed.name,
        slug: parsed.slug,
        shortName: parsed.shortName?.trim() || null,
        isDemo: parsed.isDemo,
        createdBy: parsed.actorId,
      });
      await this.repository.createAudit({
        actorId: parsed.actorId,
        institutionId: institution.id,
        action: "institution.create",
        targetType: "institution",
        targetId: institution.id,
        detail: { slug: institution.slug, isDemo: institution.isDemo },
      });
      return institution;
    } catch (error) {
      if (isUniqueViolation(error)) throw new InstitutionConflictError("Institution slug already exists.");
      throw error;
    }
  }

  async setInstitutionStatus(input: unknown): Promise<Institution> {
    const parsed = SetInstitutionStatusInputSchema.parse(input);
    await this.requirePlatformAdmin({ id: parsed.actorId, email: parsed.actorEmail ?? '' });
    const updated = await this.repository.setStatus({ institutionId: parsed.institutionId, status: parsed.status });
    if (!updated) throw new InstitutionNotFoundError();
    await this.repository.createAudit({
      actorId: parsed.actorId,
      institutionId: updated.id,
      action: "institution.status",
      targetType: "institution",
      targetId: updated.id,
      detail: { status: parsed.status },
    });
    return updated;
  }

  async assignInstitutionAdmin(input: unknown): Promise<InstitutionMembership> {
    const parsed = AssignInstitutionAdminInputSchema.parse(input);
    await this.requirePlatformAdmin({ id: parsed.actorId, email: parsed.actorEmail ?? '' });
    const institution = await this.repository.getById(parsed.institutionId);
    if (!institution) throw new InstitutionNotFoundError();
    const membership = await this.repository.upsertMembership({
      institutionId: parsed.institutionId,
      userId: parsed.userId,
      role: "institution_admin",
      status: "verified",
      isActive: true,
    });
    await this.repository.createAudit({
      actorId: parsed.actorId,
      institutionId: parsed.institutionId,
      action: "institution.assign_admin",
      targetType: "membership",
      targetId: membership.id,
      detail: { userId: parsed.userId },
    });
    return membership;
  }

  async joinInstitution(input: unknown): Promise<InstitutionMembership> {
    const parsed = JoinInstitutionInputSchema.parse(input);
    const institution = await this.repository.getById(parsed.institutionId);
    if (!institution || institution.status !== "active") {
      throw new InstitutionNotFoundError("Institution is not available.");
    }
    const existing = await this.repository.getMembership(parsed.institutionId, parsed.userId);
    if (existing && (existing.role === "institution_admin" || existing.role === "academic_moderator")) {
      // keep privileged role; just activate context
      await this.repository.setActiveInstitution(parsed.userId, parsed.institutionId);
      return existing;
    }
    const membership = await this.repository.upsertMembership({
      institutionId: parsed.institutionId,
      userId: parsed.userId,
      role: "student",
      status: "pending",
      isActive: true,
    });
    await this.repository.setActiveInstitution(parsed.userId, parsed.institutionId);
    await this.repository.setAccountType(parsed.userId, "student");
    return membership;
  }

  async setIndependentLearner(userId: string): Promise<void> {
    await this.repository.setActiveInstitution(userId, null);
    await this.repository.setAccountType(userId, "independent");
  }

  async updateAcademicProfile(input: unknown): Promise<InstitutionMembership> {
    const parsed = UpdateAcademicProfileInputSchema.parse(input);
    const membership = await this.repository.getMembership(parsed.institutionId, parsed.userId);
    if (!membership || membership.userId !== parsed.userId) {
      throw new InstitutionAuthorizationError("You can only update your own institution profile.");
    }
    const updated = await this.repository.updateAcademicProfile(parsed);
    if (!updated) throw new InstitutionNotFoundError("Membership not found.");
    return updated;
  }

  private async requirePlatformAdmin(actor: { id: string; email: string }): Promise<void> {
    if (!(await this.isPlatformAdmin(actor))) {
      throw new InstitutionAuthorizationError("Platform administrator access required.");
    }
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === "23505";
}
