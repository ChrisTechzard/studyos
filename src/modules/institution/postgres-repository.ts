import type { QueryExecutor, QueryResultRow } from "@/lib/database/query-executor";
import type {
  AcademicUnit,
  Institution,
  InstitutionId,
  InstitutionMembership,
  InstitutionRepository,
  InstitutionStatus,
  MembershipRole,
  MembershipStatus,
  UpdateAcademicProfileInput,
} from "@/modules/institution/domain";
import { AcademicUnitSchema, InstitutionSchema, InstitutionMembershipSchema } from "@/modules/institution/domain";

export function createPostgresInstitutionRepository(execute: QueryExecutor): InstitutionRepository {
  return {
    async listActiveInstitutions() {
      const rows = await execute(
        `select id, slug, name, short_name, description, logo_url, primary_color, secondary_color, accent_color, welcome_message, status, is_demo
         from public.institutions where status = 'active' order by name asc`, [],
      );
      return rows.map(mapInstitution);
    },

    async listAllInstitutions() {
      const rows = await execute(
        `select id, slug, name, short_name, description, logo_url, primary_color, secondary_color, accent_color, welcome_message, status, is_demo
         from public.institutions order by created_at desc`, [],
      );
      return rows.map(mapInstitution);
    },

    async getById(id: InstitutionId) {
      const rows = await execute(
        `select id, slug, name, short_name, description, logo_url, primary_color, secondary_color, accent_color, welcome_message, status, is_demo
         from public.institutions where id = $1 limit 1`, [id],
      );
      return rows[0] ? mapInstitution(rows[0]) : null;
    },

    async create(input) {
      const rows = await execute(
        `insert into public.institutions (name, slug, short_name, is_demo, created_by)
         values ($1,$2,$3,$4,$5)
         returning id, slug, name, short_name, description, logo_url, primary_color, secondary_color, accent_color, welcome_message, status, is_demo`,
        [input.name, input.slug, input.shortName, input.isDemo, input.createdBy],
      );
      return mapInstitution(rows[0]);
    },

    async setStatus(input) {
      const rows = await execute(
        `update public.institutions set status = $2, updated_at = now() where id = $1
         returning id, slug, name, short_name, description, logo_url, primary_color, secondary_color, accent_color, welcome_message, status, is_demo`,
        [input.institutionId, input.status],
      );
      return rows[0] ? mapInstitution(rows[0]) : null;
    },

    async upsertMembership(input) {
      const rows = await execute(
        `insert into public.institution_memberships (institution_id, user_id, role, status, is_active)
         values ($1,$2,$3,$4,$5)
         on conflict (institution_id, user_id) do update
         set role = excluded.role,
             status = excluded.status,
             is_active = excluded.is_active,
             updated_at = now()
         returning id, institution_id, user_id, role, status, is_active, faculty, department, programme, academic_level, academic_year, semester`,
        [input.institutionId, input.userId, input.role, input.status, input.isActive],
      );
      return mapMembership(rows[0]);
    },

    async getMembership(institutionId, userId) {
      const rows = await execute(
        `select id, institution_id, user_id, role, status, is_active, faculty, department, programme, academic_level, academic_year, semester
         from public.institution_memberships where institution_id = $1 and user_id = $2 limit 1`,
        [institutionId, userId],
      );
      return rows[0] ? mapMembership(rows[0]) : null;
    },

    async listMembershipsForUser(userId) {
      const rows = await execute(
        `select id, institution_id, user_id, role, status, is_active, faculty, department, programme, academic_level, academic_year, semester
         from public.institution_memberships where user_id = $1 order by created_at desc`,
        [userId],
      );
      return rows.map(mapMembership);
    },

    async listMembershipsByInstitution(institutionId) {
      const rows = await execute(
        `select m.id, m.institution_id, m.user_id, m.role, m.status, m.is_active, m.faculty, m.department, m.programme, m.academic_level, m.academic_year, m.semester
         from public.institution_memberships m
         where m.institution_id = $1
         order by m.created_at desc`,
        [institutionId],
      );
      return rows.map(mapMembership);
    },

    async setMembershipStatus(input) {
      const rows = await execute(
        `update public.institution_memberships
         set status = $3, updated_at = now()
         where institution_id = $1 and user_id = $2
         returning id, institution_id, user_id, role, status, is_active, faculty, department, programme, academic_level, academic_year, semester`,
        [input.institutionId, input.userId, input.status],
      );
      return rows[0] ? mapMembership(rows[0]) : null;
    },
    async listFaculties(institutionId) {
      const rows = await execute(`select id, institution_id, name from public.institution_faculties where institution_id = $1 order by name asc`, [institutionId]);
      return rows.map((r) => mapUnit(r));
    },
    async listDepartments(institutionId) {
      const rows = await execute(`select id, institution_id, faculty_id, name from public.institution_departments where institution_id = $1 order by name asc`, [institutionId]);
      return rows.map((r) => mapUnit(r));
    },
    async listProgrammes(institutionId) {
      const rows = await execute(`select id, institution_id, department_id, name from public.institution_programmes where institution_id = $1 order by name asc`, [institutionId]);
      return rows.map((r) => mapUnit(r));
    },
    async createFaculty(input) {
      const rows = await execute(`insert into public.institution_faculties (institution_id, name) values ($1,$2) returning id, institution_id, name`, [input.institutionId, input.name]);
      return mapUnit(rows[0]);
    },
    async createDepartment(input) {
      const rows = await execute(`insert into public.institution_departments (institution_id, faculty_id, name) values ($1,$2,$3) returning id, institution_id, faculty_id, name`, [input.institutionId, input.facultyId, input.name]);
      return mapUnit(rows[0]);
    },
    async createProgramme(input) {
      const rows = await execute(`insert into public.institution_programmes (institution_id, department_id, name) values ($1,$2,$3) returning id, institution_id, department_id, name`, [input.institutionId, input.departmentId, input.name]);
      return mapUnit(rows[0]);
    },

    async setActiveInstitution(userId, institutionId) {
      await execute(`update public.profiles set active_institution_id = $2 where id = $1`, [userId, institutionId]);
    },

    async setAccountType(userId, accountType) {
      await execute(`update public.profiles set account_type = $2 where id = $1`, [userId, accountType]);
    },

    async getActiveInstitutionForUser(userId) {
      const rows = await execute(
        `select i.id, i.slug, i.name, i.short_name, i.description, i.logo_url, i.primary_color, i.secondary_color, i.accent_color, i.welcome_message, i.status, i.is_demo
         from public.profiles p
         join public.institutions i on i.id = p.active_institution_id
         where p.id = $1 and i.status = 'active' limit 1`,
        [userId],
      );
      return rows[0] ? mapInstitution(rows[0]) : null;
    },

    async updateAcademicProfile(input: UpdateAcademicProfileInput) {
      const rows = await execute(
        `update public.institution_memberships
         set faculty = $3, department = $4, programme = $5, academic_level = $6, academic_year = $7, semester = $8, updated_at = now()
         where institution_id = $1 and user_id = $2
         returning id, institution_id, user_id, role, status, is_active, faculty, department, programme, academic_level, academic_year, semester`,
        [input.institutionId, input.userId, input.faculty ?? null, input.department ?? null, input.programme ?? null, input.academicLevel ?? null, input.academicYear ?? null, input.semester ?? null],
      );
      return rows[0] ? mapMembership(rows[0]) : null;
    },

    async createAudit(input) {
      await execute(
        `insert into public.institution_audit_log (actor_id, institution_id, action, target_type, target_id, detail)
         values ($1,$2,$3,$4,$5,$6::jsonb)`,
        [input.actorId, input.institutionId, input.action, input.targetType, input.targetId, JSON.stringify(input.detail ?? {})],
      );
    },
  };
}

function mapInstitution(row: QueryResultRow): Institution {
  return InstitutionSchema.parse({
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name ?? null,
    description: row.description ?? null,
    logoUrl: row.logo_url ?? null,
    primaryColor: row.primary_color,
    secondaryColor: row.secondary_color,
    accentColor: row.accent_color,
    welcomeMessage: row.welcome_message ?? null,
    status: row.status as InstitutionStatus,
    isDemo: Boolean(row.is_demo),
  });
}

function mapUnit(row: QueryResultRow): AcademicUnit {
  return AcademicUnitSchema.parse({
    id: row.id,
    institutionId: row.institution_id,
    name: row.name,
    facultyId: (row.faculty_id as string | null | undefined) ?? null,
    departmentId: (row.department_id as string | null | undefined) ?? null,
  });
}

function mapMembership(row: QueryResultRow): InstitutionMembership {
  return InstitutionMembershipSchema.parse({
    id: row.id,
    institutionId: row.institution_id,
    userId: row.user_id,
    role: row.role as MembershipRole,
    status: row.status as MembershipStatus,
    isActive: Boolean(row.is_active),
    faculty: row.faculty ?? null,
    department: row.department ?? null,
    programme: row.programme ?? null,
    academicLevel: row.academic_level ?? null,
    academicYear: row.academic_year ?? null,
    semester: row.semester ?? null,
  });
}
