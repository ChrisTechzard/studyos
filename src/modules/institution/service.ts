import {
  AssignInstitutionAdminInputSchema,
  CreateAcademicUnitInputSchema,
  CreateInstitutionInputSchema,
  JoinInstitutionInputSchema,
  SetInstitutionStatusInputSchema,
  SetMembershipStatusInputSchema,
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

  async listInstitutionMemberships(actor: { id: string; email: string }, institutionId: string): Promise<readonly InstitutionMembership[]> {
    await this.requireInstitutionManager(actor, institutionId);
    return this.repository.listMembershipsByInstitution(institutionId);
  }

  async setMembershipStatus(input: unknown): Promise<InstitutionMembership> {
    const parsed = SetMembershipStatusInputSchema.parse(input);
    await this.requireInstitutionManager({ id: parsed.actorId, email: parsed.actorEmail ?? "" }, parsed.institutionId);
    const target = await this.repository.getMembership(parsed.institutionId, parsed.userId);
    if (!target) throw new InstitutionNotFoundError("Membership not found.");
    // prevent demoting/removing last-resort safety: institution admins cannot change own status via this flow
    if (target.userId === parsed.actorId && target.role === "institution_admin") {
      throw new InstitutionAuthorizationError("You cannot change your own institution admin membership status.");
    }
    // only platform admin can change institution_admin role holders' status
    const isPlatform = await this.isPlatformAdmin({ id: parsed.actorId, email: parsed.actorEmail ?? "" });
    if (target.role !== "student" && !isPlatform) {
      throw new InstitutionAuthorizationError("Only a platform administrator can change privileged memberships.");
    }
    const updated = await this.repository.setMembershipStatus({ institutionId: parsed.institutionId, userId: parsed.userId, status: parsed.status });
    if (!updated) throw new InstitutionNotFoundError("Membership not found.");
    await this.repository.createAudit({
      actorId: parsed.actorId,
      institutionId: parsed.institutionId,
      action: "membership.status",
      targetType: "membership",
      targetId: updated.id,
      detail: { userId: parsed.userId, status: parsed.status, role: target.role },
    });
    return updated;
  }

  async listAcademicStructure(institutionId: string) {
    const institution = await this.repository.getById(institutionId);
    if (!institution || institution.status !== "active") throw new InstitutionNotFoundError("Institution not available.");
    const [faculties, departments, programmes] = await Promise.all([
      this.repository.listFaculties(institutionId),
      this.repository.listDepartments(institutionId),
      this.repository.listProgrammes(institutionId),
    ]);
    return { faculties, departments, programmes };
  }

  async createAcademicUnit(input: unknown) {
    const parsed = CreateAcademicUnitInputSchema.parse(input);
    await this.requireInstitutionManager({ id: parsed.actorId, email: parsed.actorEmail ?? "" }, parsed.institutionId);
    if (parsed.kind === "faculty") {
      const created = await this.repository.createFaculty({ institutionId: parsed.institutionId, name: parsed.name });
      await this.repository.createAudit({ actorId: parsed.actorId, institutionId: parsed.institutionId, action: "academic.faculty.create", targetType: "faculty", targetId: created.id, detail: { name: parsed.name } });
      return created;
    }
    if (parsed.kind === "department") {
      const created = await this.repository.createDepartment({ institutionId: parsed.institutionId, facultyId: parsed.facultyId ?? null, name: parsed.name });
      await this.repository.createAudit({ actorId: parsed.actorId, institutionId: parsed.institutionId, action: "academic.department.create", targetType: "department", targetId: created.id, detail: { name: parsed.name } });
      return created;
    }
    const created = await this.repository.createProgramme({ institutionId: parsed.institutionId, departmentId: parsed.departmentId ?? null, name: parsed.name });
    await this.repository.createAudit({ actorId: parsed.actorId, institutionId: parsed.institutionId, action: "academic.programme.create", targetType: "programme", targetId: created.id, detail: { name: parsed.name } });
    return created;
  }

  async getManagedInstitutionForUser(actor: { id: string; email: string }): Promise<{ institution: Institution; membership: InstitutionMembership } | null> {
    const memberships = await this.repository.listMembershipsForUser(actor.id);
    const manager = memberships.find((m) => (m.role === "institution_admin" || m.role === "academic_moderator") && m.status === "verified");
    if (!manager) {
      // platform admin has no implicit institution scope
      return null;
    }
    const institution = await this.repository.getById(manager.institutionId);
    if (!institution) return null;
    return { institution, membership: manager };
  }

  private async requireInstitutionManager(actor: { id: string; email: string }, institutionId: string): Promise<void> {
    if (await this.isPlatformAdmin(actor)) return;
    const membership = await this.repository.getMembership(institutionId, actor.id);
    if (!membership || membership.status !== "verified" || (membership.role !== "institution_admin" && membership.role !== "academic_moderator")) {
      throw new InstitutionAuthorizationError("Institution administrator access required.");
    }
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
