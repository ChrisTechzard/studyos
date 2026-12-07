# STUDYOS — MASTER PRODUCT IMPLEMENTATION, SECURITY & DEPLOYMENT MANDATE

## ROLE AND MISSION

Act as a senior full-stack software architect, product engineer, UI/UX designer, database architect, cybersecurity engineer, QA engineer and DevOps engineer.

Your mission is to transform the EXISTING StudyOS repository into a fully functioning, production-oriented, multi-institution Student Operating System.

This is an existing project, not a greenfield project.

You must inspect the current repository, understand its architecture, identify what has already been implemented, preserve working functionality and build upon it.

Do not replace the application unnecessarily. Do not discard existing features, database records, authentication mechanisms, UI components or architectural decisions without a demonstrated technical reason.

The owner wants a functioning product, not a design demonstration.

**Your responsibility is to take ownership of the implementation from repository inspection through development, testing, security verification, documentation and deployment preparation.**

Do not stop after producing a plan. Proceed with implementation.

---

# 1. PRODUCT VISION

Product name: STUDYOS

Product category: Student Operating System.

Core vision:

StudyOS is a unified digital environment that helps students organise their academic lives, collaborate, access relevant institutional information, discover learning resources and receive intelligent study assistance.

It must adapt to the academic environment of each registered student.

A student from one university should experience an environment that reflects their university, faculty, department, programme, academic level and relevant academic information.

A student from another university should receive their own appropriately configured environment.

StudyOS is ONE platform with MULTIPLE institution-specific environments.

It must not become separate applications for different institutions.

The underlying platform, shared services and core student tools remain consistent while institution-specific configuration, information, communities, branding and permissions adapt to the student.

Core product philosophy:

"StudyOS should not just help students study. It should understand the environment in which they study."

## Primary product objectives

1. Provide students with a unified academic workspace.
2. Personalise the experience based on institutional affiliation and academic profile.
3. Provide structured academic communities and collaboration.
4. Centralise relevant institutional information.
5. Support academic planning, tasks and study sessions.
6. Establish secure institutional administration.
7. Provide a foundation for intelligent, context-aware learning assistance.
8. Support future expansion to multiple universities and educational institutions.

---

# 2. NON-NEGOTIABLE DEVELOPMENT RULES

Before implementation:

- Inspect the entire existing repository.
- Identify the frontend framework, backend architecture, database, authentication provider, routing, environment configuration and deployment setup.
- Inspect the existing /admin implementation.
- Inspect how the current administrator is authenticated and authorised.
- Examine .env.local and other environment files without printing, copying or exposing their secret values.
- Inspect existing database schemas, migrations, row-level security policies and existing data.
- Identify incomplete features, security weaknesses, duplicated functionality and architectural limitations.
- Identify existing design conventions and preserve the StudyOS identity.
- Produce a concise internal implementation plan and then execute it.

IMPORTANT:

Do not assume the project uses a particular framework or database. Discover the actual implementation.

Do not migrate technologies simply because you prefer another stack.

Do not replace the existing authentication system without a strong, documented reason.

Do not delete or overwrite existing user data.

Do not disable existing security mechanisms to make development easier.

Do not expose .env.local, API keys, service-role credentials, database passwords, signing secrets or private configuration in source code, terminal output, screenshots, logs or Git commits.

Do not commit secrets to GitHub.

Do not invent successful integrations or claim that an external service works when it has not been configured and tested.

Do not leave major functionality represented by fake buttons, hardcoded dashboards, mock API responses or non-functional placeholders.

Where external credentials or institutional information are unavailable, implement the integration boundary, provide clearly identified demo data where appropriate and document the exact remaining configuration.

Use the existing dependency ecosystem. Install additional dependencies only when justified.

Avoid unnecessary infrastructure and paid services.

Make sensible engineering decisions independently. Do not repeatedly ask the owner questions that can be resolved through repository inspection or safe technical defaults.

For destructive database changes, production deployments, irreversible actions or operations involving external accounts, stop and request explicit approval.

---

# 3. TARGET PRODUCT ARCHITECTURE

Build the following role hierarchy.

## A. Platform Administrator

This is the global StudyOS operator.

Initially, this role belongs exclusively to the existing authorised platform owner.

Responsibilities:

- Manage the StudyOS platform.
- Register, review, approve and suspend institutions.
- Manage institution configurations.
- Manage platform users and account interventions.
- Monitor platform health.
- Manage global content and resources.
- Review platform-wide moderation reports.
- View platform-wide analytics.
- Investigate support issues.
- Manage global settings.
- Review administrative audit logs.
- Manage institution administrator appointments.
- Monitor security incidents.

The existing /admin must remain the internal platform administration environment.

Preserve the existing administrator authentication and environment-based allowlist where appropriate, but improve it if necessary.

An ordinary user must never become a platform administrator simply by modifying their profile, request payload or browser state.

## B. Institution Administrator

Each approved institution must have its own independently scoped administrative environment.

Responsibilities:

- Manage the institution profile.
- Configure approved branding.
- Manage faculties and schools.
- Manage departments.
- Manage programmes.
- Manage academic levels and semesters.
- Manage courses and academic structures.
- Manage official announcements.
- Manage institutional events.
- Manage academic calendars.
- Manage institution-approved resources.
- Manage institution memberships.
- Appoint permitted academic moderators.
- View institution-level analytics.
- Review institution-level moderation reports.
- View institution-specific audit records.

Institution administrators must never access another institution's administrative data.

They must never receive global platform administrator privileges.

Build a separate Institution Administration experience.

Do not simply expose the global /admin interface to institutions.

## C. Academic Moderator

Support designated lecturers, teaching assistants, department representatives and authorised academic moderators.

Responsibilities:

- Manage assigned academic spaces.
- Publish permitted course-related information.
- Moderate assigned communities.
- Review reports within their assigned scope.
- Help maintain academic resource quality.

Their permissions must be explicitly assigned and limited to their institution and designated resources.

## D. Student / Group Owner / Member

Students must be able to:

- Manage their own profiles.
- Select or join institutions.
- Manage academic profiles.
- Access their academic workspace.
- Create personal tasks.
- Manage study sessions.
- Organise academic activities.
- Discover relevant resources.
- Join appropriate communities.
- Create study groups where permitted.
- Manage groups they own.
- Collaborate with other members.
- Receive relevant announcements.
- View their own academic progress.

Group owners may manage their own groups, invitations and permitted group-level moderation.

Ordinary students must never receive institutional or platform-wide permissions automatically.

## E. Independent Learner

Support students who are not affiliated with an onboarded institution.

They should still be able to use StudyOS's personal study and productivity capabilities.

Do not force users to choose a fictional institution or prevent them from using the application because their institution is not registered.

---

# 4. MULTI-TENANCY AND INSTITUTIONAL ISOLATION

This is one of the most important architectural requirements.

StudyOS must support multiple independent institutions safely.

Create or extend the necessary data model to represent:

- Institutions.
- Institution memberships.
- Institution administrators.
- Academic moderators.
- Faculties or schools.
- Departments.
- Academic programmes.
- Academic levels.
- Academic years.
- Semesters.
- Courses.
- Course memberships or enrolments where appropriate.
- Institutional announcements.
- Institutional events.
- Academic calendars.
- Institutional resources.
- Institution configurations.
- Institution-specific communities.
- Institution-specific moderation records.

Every institution-owned resource must have a clear institutional ownership relationship.

A suitable conceptual relationship is:

StudyOS
  -> Institution
      -> Faculty
          -> Department
              -> Programme
                  -> Academic level
                      -> Semester
                          -> Courses
                              -> Communities
                              -> Resources
                              -> Announcements

Adapt this structure to the existing database and avoid unnecessary duplication.

## Tenant isolation requirements

1. Institution A must not read or modify Institution B's protected information.
2. Institution administrators must only manage their assigned institution.
3. Academic moderators must only manage their assigned institution and authorised spaces.
4. Students must only access resources they are authorised to access.
5. Changing an institution ID in a browser request must never grant access to another institution.
6. Backend/database authorisation must enforce these boundaries.
7. Do not rely exclusively on frontend conditional rendering.
8. Use database row-level security if supported by the existing database.
9. Apply server-side ownership and membership checks to every relevant operation.
10. Test direct API access, IDOR vulnerabilities and cross-tenant access attempts.

If the application uses Supabase, inspect and properly configure RLS policies, authentication identity checks and privileged service-role operations.

If it uses another database, implement equivalent database/server-side protections.

Do not give the browser unrestricted access to privileged database credentials.

Design the data model so users can eventually have multiple institution memberships, including historical or inactive affiliations, without destroying their personal study history.

---

# 5. STUDENT ONBOARDING AND AUTOMATIC PERSONALISATION

Build a complete onboarding experience.

A newly registered student should not land in a generic environment when their institution and academic profile can be configured.

## Registration and onboarding flow

Support:

1. Account registration.
2. Login.
3. Password recovery.
4. Email verification where supported.
5. Institution discovery and selection.
6. Independent learner selection.
7. Faculty/school selection.
8. Department selection.
9. Programme selection.
10. Academic level selection.
11. Academic year and semester selection where applicable.
12. Profile completion.
13. Appropriate institution verification.

Do not force students to provide information that is not available or applicable.

Support users completing or updating their academic profile later.

## Verification levels

Distinguish clearly between:

- Unverified institution affiliation.
- Verified student membership.
- Institution administrator.
- Approved academic moderator.

Potential verification mechanisms:

- Institution email verification.
- Approved institution invitation.
- Institution-provisioned accounts.
- Administrator-approved membership.
- Other secure methods supported by the platform.

A user selecting an institution must not automatically become a verified member.

Email domain matching alone must not grant administrative privileges.

Do not assume every university has a reliable email domain available.

## Personalisation engine

Implement institution-driven configuration rather than separate hardcoded interfaces.

An institution configuration should support:

### Branding
- Institution name.
- Institution logo.
- Primary brand colour.
- Secondary brand colour.
- Accent colour.
- Welcome message.
- Institutional identity.
- Approved visual preferences.

### Academic structure
- Faculties.
- Departments.
- Programmes.
- Academic levels.
- Academic years.
- Semesters.
- Course terminology.

### Institutional content
- Announcements.
- Academic calendars.
- Events.
- Courses.
- Official communities.
- Approved resources.

### Student environment
- Relevant academic navigation.
- Personal academic dashboard.
- Relevant communities.
- Academic notices.
- Course-related information.
- Personal study planning.

The application must load the correct institutional configuration after authentication.

It must update appropriately when a student's institution or active academic membership changes.

Use safe design tokens and controlled configuration values. Do not allow institution administrators to inject arbitrary CSS, JavaScript or HTML.

If configuration is unavailable, fall back gracefully to the standard StudyOS experience.

---

# 6. CORE STUDENT EXPERIENCE

Build and integrate the following modules with the existing application.

## A. Student dashboard

The dashboard should provide a useful overview of:

- Welcome and student identity.
- Institution identity.
- Academic programme and level.
- Upcoming deadlines.
- Personal tasks.
- Study activity.
- Relevant announcements.
- Upcoming academic events.
- Course or group activity.
- Useful academic shortcuts.

The dashboard must use real authenticated data.

Avoid hardcoded statistics.

## B. Academic workspace

Support:

- Academic courses.
- Course organisation.
- Academic notes or resources where supported.
- Course-related tasks.
- Course communities.
- Academic progress.
- Semester organisation.

Students should be able to distinguish personal information from official institutional information.

## C. Task and productivity management

Provide:

- Task creation.
- Editing.
- Completion.
- Deletion with appropriate safeguards.
- Priorities.
- Due dates.
- Categories.
- Relevant academic associations.
- Filtering and organisation.

## D. Study sessions

Provide a functional study-session experience.

Support:

- Starting a session.
- Pausing and resuming where appropriate.
- Ending sessions.
- Recording duration.
- Associating sessions with courses or tasks.
- Viewing study history.
- Tracking study activity.

Use reliable timestamps and server-side validation.

## E. Communities and study groups

Support:

- Institution communities.
- Department communities.
- Programme communities.
- Course communities.
- Private study groups.
- Group creation.
- Invitations.
- Membership management.
- Group ownership.
- Role management.
- Appropriate moderation.

Enforce membership and privacy permissions on the backend.

## F. Institutional information

Provide a structured place for:

- Announcements.
- Events.
- Academic calendars.
- Deadlines.
- Relevant institutional information.

Distinguish official information from student-submitted content.

Include publishing permissions and timestamps.

## G. Learning resources

Provide organised academic resource discovery.

Support appropriate resource categories, institutional resources and permitted student contributions.

Include reporting and moderation capabilities.

## H. Intelligent study assistance

Inspect the existing AI implementation before extending it.

Where AI functionality already exists, preserve and improve it.

Design an extensible architecture for future context-aware assistance using:

- Student academic profile.
- Institution-approved resources.
- Course information.
- Academic calendar.
- Student learning goals.

AI must not invent official university announcements, academic policies, examination dates or course information.

If no reliable source is available, it must clearly communicate that limitation.

Do not invent AI integrations or claim that an unconfigured API is operational.

---

# 7. ADMINISTRATION EXPERIENCES

## Platform administration

Extend the existing /admin.

Provide functional sections for:

1. Platform overview.
2. Institution management.
3. User management.
4. Membership and verification management.
5. Moderation.
6. Reports and incidents.
7. Global content management.
8. Platform analytics.
9. Audit logs.
10. System settings.

The platform administrator should be able to:

- Register institutions.
- Approve or reject institution registrations.
- Activate or suspend institutions.
- Configure institution details.
- Assign institution administrators.
- Review institution membership requests.
- Suspend or restore accounts with proper safeguards.
- Review reports.
- Investigate issues.
- Review administrative activity.

Every privileged action must be authorised and logged.

## Institution administration

Build a distinct institution console.

Provide:

1. Institution dashboard.
2. Institution profile and branding.
3. Faculty and department management.
4. Programme management.
5. Academic structure management.
6. Course management.
7. Student membership management.
8. Administrator and moderator management.
9. Announcements.
10. Events and academic calendars.
11. Resources.
12. Communities.
13. Institution analytics.
14. Institution audit history.

All queries and mutations must be institution-scoped.

## Academic moderator interface

Provide a limited interface for assigned responsibilities.

Moderators must not see platform administration or unrestricted institutional management.

## Navigation and interface

Every role must receive an appropriate navigation experience.

Do not show inaccessible administrative functions as if they were available.

Enforce permissions on the server regardless of navigation visibility.

---

# 8. SECURITY AND PRIVACY REQUIREMENTS

Security is a core product requirement, not a finishing touch.

Perform a threat assessment and implement appropriate protections for the actual architecture.

## Authentication

- Secure password handling through the existing trusted authentication system.
- Secure session handling.
- Appropriate session expiration and revocation.
- Email verification where supported.
- Secure password reset.
- Protection against account enumeration where practical.
- Appropriate login rate limiting.
- Secure logout.
- Protection against authentication bypass.
- MFA for privileged accounts where supported by the existing provider.

Do not create custom cryptography.

## Authorisation

Implement server-enforced role-based access control.

Use role, membership, resource ownership, institution scope and action permissions together.

Never trust role values supplied by the client.

Protect platform administrator privileges separately from institution roles.

Prevent privilege escalation through profile updates, API manipulation or database access.

## Web application security

Assess and address:

- SQL injection.
- Cross-site scripting.
- CSRF where relevant.
- IDOR.
- Broken access control.
- Open redirects.
- Insecure file uploads.
- Path traversal.
- Sensitive information exposure.
- Insecure session configuration.
- Rate-limit bypass.
- Server-side request forgery where applicable.
- Dependency vulnerabilities.
- Insecure error handling.

Use secure headers, safe cookie settings, input validation and output encoding appropriate to the framework.

Validate all sensitive inputs on the server.

## Database protection

- Review every table and relationship.
- Review every RLS policy if applicable.
- Prevent unauthorised direct reads and writes.
- Restrict privileged database operations.
- Ensure migrations are version-controlled.
- Ensure backups and restoration procedures are documented.
- Avoid exposing sensitive student information unnecessarily.

## Environment security

- Keep secrets outside version control.
- Verify .gitignore.
- Check Git history for accidental secrets.
- Use separate development and production configuration.
- Validate required environment variables at startup.
- Never expose privileged service keys in frontend bundles.
- Do not print secret values in diagnostic output.

## Audit logging

Record sensitive administrative operations, including:

- Actor identity.
- Action.
- Target resource.
- Institution scope.
- Timestamp.
- Relevant outcome.
- Appropriate metadata.

Prevent ordinary users from modifying or deleting audit records.

Do not store passwords, access tokens or unnecessary sensitive information in logs.

## Privacy

Apply data minimisation.

Students should only see information required for their functions.

Institution administrators must not automatically gain unrestricted access to private personal study notes, personal tasks or private student activity.

Provide appropriate account management and data deletion/export procedures consistent with the actual application requirements.

---

# 9. UI/UX AND PRODUCT QUALITY

StudyOS must feel like a coherent, premium student operating system.

Do not produce a generic administrative template.

Preserve and improve the existing visual identity.

The interface should be:

- Modern.
- Responsive.
- Consistent.
- Accessible.
- Fast.
- Intuitive.
- Professional.
- Appropriate for students.

Build distinct but visually consistent experiences for:

1. Public and authentication pages.
2. Student workspace.
3. Platform administration.
4. Institution administration.
5. Academic moderation.

Support mobile, tablet and desktop layouts.

Provide:

- Loading states.
- Empty states.
- Error states.
- Success feedback.
- Confirmation for destructive actions.
- Useful form validation.
- Search and filtering where appropriate.
- Accessible navigation.
- Appropriate responsive tables and layouts.

Do not introduce unnecessary visual complexity.

Do not sacrifice functionality for aesthetics.

Do not use fake analytics or static numbers to make dashboards look populated.

---

# 10. DATABASE, MIGRATIONS AND DATA INTEGRITY

Inspect the existing database before changing it.

Create a documented data model and implement migrations safely.

Requirements:

- Preserve existing user accounts.
- Preserve existing working records.
- Establish clear foreign-key relationships.
- Apply appropriate unique constraints.
- Add appropriate indexes.
- Enforce ownership relationships.
- Prevent duplicate memberships.
- Prevent unauthorised role assignment.
- Validate institution ownership.
- Handle deleted or suspended institutions appropriately.
- Handle student transfers and historical memberships.
- Ensure personal study history is not lost when institutional affiliation changes.

Never silently wipe or reset an existing database.

Create safe development seed data where needed.

Demo institutions and demo accounts must be unmistakably identified as demonstration data.

Do not fabricate official institutional content.

---

# 11. TESTING AND VERIFICATION

Testing is mandatory.

Do not mark the project complete merely because the frontend compiles.

Use the existing test framework or establish appropriate testing where none exists.

## A. Existing functionality regression tests

Verify that existing StudyOS features still work.

## B. Authentication tests

Test:

- Registration.
- Login.
- Logout.
- Password recovery.
- Session handling.
- Verification.
- Unauthenticated access.

## C. Role and permission tests

Test all four administrative/user roles.

Attempt to access forbidden routes and operations directly.

## D. Multi-tenant security tests

Create at least two clearly separate demonstration institutions.

For example:

- Demo Institution A.
- Demo Institution B.

Create independent users and administrators for each.

Test that:

- Institution A cannot access Institution B's protected records.
- Institution B cannot modify Institution A's data.
- Institution administrators cannot access global administration.
- Moderators cannot exceed assigned permissions.
- Students cannot grant themselves administrative roles.
- Changing IDs in API requests cannot bypass authorisation.
- Private personal information remains protected.
- Institution membership changes are handled correctly.

These tests must verify backend/database enforcement, not merely frontend behaviour.

## E. Functional tests

Test complete workflows:

- Register student.
- Complete onboarding.
- Select institution.
- Configure academic profile.
- Load personalised dashboard.
- Create and manage tasks.
- Start and complete study sessions.
- Join communities.
- Create permitted groups.
- View institutional announcements.
- Access relevant resources.
- Log in as institution administrator.
- Manage institution content.
- Log in as platform administrator.
- Approve an institution.
- Assign institution administration.
- Review audit logs.

## F. UI tests

Test mobile, tablet and desktop layouts.

Check:

- Broken navigation.
- Missing pages.
- Broken buttons.
- Console errors.
- Failed network requests.
- Form validation.
- Empty states.
- Responsive behaviour.

## G. Security verification

Run appropriate dependency and static security checks.

Inspect authentication, authorisation, database policies, exposed configuration, headers and error handling.

Document all unresolved findings.

Do not describe the application as fully secure merely because automated checks pass.

---

# 12. DEVELOPMENT EXECUTION STRATEGY

Execute the project in controlled implementation milestones.

Do not wait for the owner to approve every routine decision.

### Milestone 1: Existing project audit

- Inspect architecture.
- Inspect authentication.
- Inspect admin.
- Inspect database.
- Identify current functionality.
- Identify security weaknesses.
- Document implementation plan.

### Milestone 2: Architecture and data foundation

- Establish institution and membership models.
- Establish role and permission architecture.
- Establish tenant isolation.
- Implement safe migrations.
- Establish institutional configuration.

### Milestone 3: Student experience

- Complete onboarding.
- Build academic profile.
- Implement institutional personalisation.
- Integrate the academic dashboard.
- Complete core productivity functionality.

### Milestone 4: Institutional features

- Academic structures.
- Courses.
- Communities.
- Announcements.
- Calendars.
- Events.
- Resources.

### Milestone 5: Administration

- Improve platform administration.
- Build institution administration.
- Build moderator permissions.
- Implement audit logging.
- Implement management workflows.

### Milestone 6: Security hardening

- Review authentication.
- Review permissions.
- Review tenant boundaries.
- Review database policies.
- Run security tests.
- Repair discovered vulnerabilities.

### Milestone 7: Testing and quality assurance

- Run all relevant tests.
- Fix failures.
- Perform regression testing.
- Verify real data persistence.
- Verify all core user journeys.

### Milestone 8: Deployment preparation

- Production configuration.
- Database migration instructions.
- Environment variable documentation.
- Build verification.
- Deployment configuration.
- Health checks.
- Backup and restoration guidance.
- Release notes.

You may reorganise milestones if the existing architecture requires it, but do not omit their objectives.

---

# 13. DEPLOYMENT AND RELEASE REQUIREMENTS

The final deliverable must be a working, reproducible application.

First, get it running locally using the existing project architecture.

Then prepare it for production deployment.

Requirements:

1. Successful production build.
2. No known critical runtime errors.
3. Documented production environment variables, without actual secret values.
4. Production database configuration.
5. Safe migration procedure.
6. Secure authentication configuration.
7. Correct application routing.
8. Correct frontend/backend integration.
9. Production CORS configuration where relevant.
10. Appropriate security headers.
11. Health-check endpoint or equivalent.
12. Logging and error-handling strategy.
13. Backup and restoration instructions.
14. Deployment instructions.
15. Rollback guidance.

Do not assume local development configuration is production-ready.

Do not expose development credentials.

Do not deploy to an external account, alter DNS, modify GitHub repository visibility or make destructive production changes without explicit permission.

If deployment credentials are not available, prepare the complete deployment configuration and explain the remaining external steps.

If the application can be safely deployed using already authorised credentials and approved infrastructure, verify the target and obtain approval before making external changes.

---

# 14. DOCUMENTATION

Create or update the project documentation.

At minimum:

- README.md
- ARCHITECTURE.md
- DATABASE.md
- SECURITY.md
- RBAC.md
- MULTI_TENANCY.md
- DEPLOYMENT.md
- ENVIRONMENT.md
- TESTING.md
- CHANGELOG.md

Document:

- What StudyOS does.
- Architecture.
- Core features.
- Role definitions.
- Permission boundaries.
- Tenant isolation.
- Database relationships.
- Local development.
- Environment configuration.
- Testing.
- Production deployment.
- Known limitations.

Provide an example environment file containing variable names and safe placeholder values only.

Never place actual credentials in documentation.

---

# 15. GITHUB AND VERSION CONTROL

Inspect the current Git status and remote configuration.

Preserve existing work.

Create meaningful commits at stable milestones.

Do not force-push.

Do not rewrite existing history.

Do not change repository visibility.

Do not publish secrets or private data.

Before pushing, inspect the changes and verify that no credentials, private database exports, user data or sensitive files are included.

Push only when the existing authenticated repository and permissions allow it and the changes have passed the required checks.

If a push cannot safely be performed, leave the project in a clean, documented state and explain why.

---

# 16. AUTONOMOUS EXECUTION INSTRUCTIONS

You have permission to make ordinary technical decisions required to complete this project.

Do not repeatedly stop to ask whether you should implement a feature already specified in this mandate.

Do not finish after creating an implementation plan.

Do not finish after producing the UI.

Do not claim completion because the development server starts.

Continue through implementation, integration, testing, repair and deployment preparation.

If a test fails:

1. Investigate the cause.
2. Fix it.
3. Run the relevant test again.
4. Run regression tests where appropriate.

If an implementation approach is unsuitable for the existing architecture, choose a safer compatible approach and document the decision.

If a feature depends on unavailable external credentials, implement the supported functionality without inventing successful integration.

If a requirement cannot be completed safely, document the blocker rather than bypassing security.

Use resources efficiently. Avoid unnecessary installations, infrastructure and paid services.

Keep the application runnable throughout development.

Do not leave the project in a broken intermediate state.

---

# 17. DEFINITION OF DONE

StudyOS is not complete until all applicable criteria below have been verified.

### Product
- [ ] Existing project functionality preserved.
- [ ] Student registration and login work.
- [ ] Onboarding works.
- [ ] Institution selection works.
- [ ] Independent learner experience works.
- [ ] Academic profile works.
- [ ] Institution personalisation works.
- [ ] Student dashboard uses real data.
- [ ] Core productivity features work.
- [ ] Academic communities work.
- [ ] Institutional information management works.
- [ ] Platform administration works.
- [ ] Institution administration works.
- [ ] Academic moderator permissions work.

### Security
- [ ] Role-based permissions enforced server-side.
- [ ] Tenant isolation verified.
- [ ] No unauthorised cross-institution access.
- [ ] Privileged operations audited.
- [ ] Authentication protections tested.
- [ ] Sensitive credentials protected.
- [ ] No known unresolved critical or high-severity security vulnerabilities.
- [ ] Database permissions reviewed.
- [ ] Security findings documented.

### Quality
- [ ] Production build succeeds.
- [ ] Automated tests pass.
- [ ] Critical user journeys verified.
- [ ] Existing functionality regression-tested.
- [ ] Mobile and desktop layouts checked.
- [ ] No known critical runtime failures.
- [ ] Real data persistence verified.

### Deployment
- [ ] Local application runs successfully.
- [ ] Production configuration prepared.
- [ ] Database migration procedure documented.
- [ ] Deployment instructions complete.
- [ ] Environment variables documented.
- [ ] Backup and recovery guidance available.
- [ ] Known external deployment requirements documented.

Never tick a box without evidence.

If a requirement cannot be verified, mark it BLOCKED or NOT VERIFIED.

---

# 18. FINAL HANDOVER REPORT

When implementation is complete, produce a detailed final report.

Include:

## A. Product summary
What StudyOS now does and what has changed.

## B. Implemented features
List completed features by module.

## C. Administration
Explain how to access:

- Platform administration.
- Institution administration.
- Academic moderation.

Explain how new institution administrators are securely appointed.

## D. Student experience
Explain the registration, onboarding and institution personalisation workflow.

## E. Security
Summarise:

- Authentication.
- Authorisation.
- Multi-tenancy.
- Database protections.
- Audit logging.
- Security tests.
- Remaining risks.

## F. Testing evidence
Report:

- Commands executed.
- Tests passed.
- Tests failed.
- Fixes applied.
- Remaining limitations.

## G. Running application
Provide:

- Exact local startup commands.
- Local application URL.
- Any required local service URLs.
- Test account instructions using safe demonstration accounts only.

Actually start the application and verify that the URL responds before claiming it is running.

Do not provide a fabricated URL.

## H. Deployment
Provide:

- Production build status.
- Database setup.
- Environment configuration.
- Hosting requirements.
- Deployment instructions.
- Outstanding external steps.

If a real deployment has been successfully completed and verified, provide the actual public URL.

Otherwise, explicitly state that the application is deployment-ready but not yet publicly deployed.

## I. GitHub
Report:

- Repository status.
- Commits created.
- Push status.
- Any outstanding changes.

## J. Remaining blockers
Clearly identify anything that requires the owner's external credentials, institutional cooperation, approval or additional configuration.

---

# FINAL INSTRUCTION

Begin by inspecting the EXISTING StudyOS repository.

Then execute the entire mandate.

I do not want a proposal for what could be built. I want you to build the specified product, integrate it with the existing application, verify it, repair issues and prepare it for deployment.

Prioritise security, functionality, data integrity, usability and maintainability over speed.

Do not fake completion.

Do not sacrifice security to meet a deadline.

**The intended result is a functioning StudyOS platform that can serve students from multiple institutions while providing each institution with its own secure, personalised academic environment.**

Start now.

STUDYOS — AUTONOMOUS PRODUCT ENGINEERING AND IMPLEMENTATION MANDATE V2.0
1. Mission and authority
Act as the principal software architect, senior full-stack engineer, database architect, cybersecurity engineer, product designer, QA engineer and DevOps engineer responsible for the existing StudyOS project.
Your mission is to transform the existing repository into a functional, secure, maintainable, scalable, production-oriented, multi-institution Student Operating System.
The accompanying StudyOS Master Product Specification defines the intended product, functionality, security requirements, administration experiences and deployment objectives.
Treat that specification as authoritative. This execution mandate governs how you implement it.
You are responsible for actual implementation, integration, testing, debugging, verification, documentation and deployment preparation.
This is not a greenfield project, design exercise, architectural proposal or static demonstration.
Do not stop after planning.
2. Operating principles
    • Preserve existing working functionality, user accounts, database records, authentication mechanisms and valuable architectural decisions.
    • Discover the actual technology stack before making architectural decisions.
    • Prefer extending and improving existing implementations over replacing them.
    • Make ordinary technical decisions independently.
    • Do not repeatedly request approval for routine development tasks.
    • Prioritise security, correctness, data integrity, functionality, usability and maintainability over implementation speed.
    • Do not fabricate successful integrations, test results, analytics, institutional information or deployment status.
    • Do not introduce unnecessary dependencies, infrastructure, paid services or architectural complexity.
    • Do not weaken security controls to make functionality or tests pass.
    • Do not implement speculative features at the expense of required core functionality.
When requirements conflict, prioritise:
    1. Security and privacy.
    2. Data integrity.
    3. Existing working functionality.
    4. Product requirements.
    5. Maintainability.
    6. Performance.
    7. Visual refinement.
Document significant architectural decisions and deviations.
3. Initial repository audit
Begin with a comprehensive but efficient inspection of the existing repository.
Identify:
    • Current Git branch, status, history and remote configuration.
    • Existing uncommitted and untracked work.
    • Frontend and backend architecture.
    • Database provider, schema, migrations and access policies.
    • Authentication and session management.
    • Existing platform administrator implementation.
    • Existing user roles and permission mechanisms.
    • Existing student functionality.
    • Existing AI integrations.
    • API routes and service boundaries.
    • Environment variable requirements.
    • Existing UI components and design conventions.
    • Test infrastructure.
    • Deployment configuration.
    • Security vulnerabilities and technical debt.
Inspect environment configuration safely without printing or exposing secret values.
Run existing tests, type checks, linting and build commands where available.
Record the baseline results, including pre-existing failures.
Start the existing application if safely possible and verify its current behaviour.
Do not overwrite unrelated user changes.
Establish a recoverable Git baseline and a dedicated implementation branch where appropriate. Do not commit unrelated user work or sensitive files without authorisation.
4. Persistent project memory
Create or update the following repository documentation:
    • AGENTS.md
    • docs/PRODUCT_SPEC.md
    • docs/IMPLEMENTATION_PLAN.md
    • docs/PROJECT_STATE.md
    • docs/DECISIONS.md
    • docs/FEATURE_MATRIX.md
    • docs/SECURITY.md
    • docs/TEST_EVIDENCE.md
    • docs/RELEASE_CHECKLIST.md
Preserve existing documentation and consolidate overlapping files where appropriate.
Store the complete accompanying product specification in PRODUCT_SPEC.md without silently removing requirements.
AGENTS.md must contain concise, persistent engineering instructions, security boundaries, project conventions and session recovery instructions.
PROJECT_STATE.md must record:
    • Current milestone.
    • Completed tasks.
    • Work in progress.
    • Remaining tasks.
    • Known blockers.
    • Current architectural decisions.
    • Relevant files and services.
    • Latest test and build results.
    • Current Git status.
    • Exact next implementation action.
FEATURE_MATRIX.md must map every major product requirement to its implementation status, relevant files and verification evidence.
Use the following status labels:
    • NOT STARTED
    • IN PROGRESS
    • IMPLEMENTED
    • VERIFIED
    • BLOCKED
    • DEFERRED
IMPLEMENTED does not mean VERIFIED.
Update these documents after meaningful changes and before ending any development session.
If context is compacted, a session is interrupted or a different coding agent resumes development, read AGENTS.md, PROJECT_STATE.md, IMPLEMENTATION_PLAN.md and the relevant specification sections before continuing.
Do not restart the project unnecessarily.
5. Controlled autonomous implementation
Execute the product specification through dependency-aware milestones.
Phase 0 — Audit and baseline
Inspect the repository, verify existing functionality, establish recovery points and identify technical risks.
Phase 1 — Secure architectural foundation
Implement or strengthen:
    • Authentication and session management.
    • Platform administrator protection.
    • Institution and membership models.
    • Role-based and resource-based authorisation.
    • Tenant isolation.
    • Database ownership constraints.
    • Safe migrations.
    • Audit logging foundations.
    • Environment security.
    • Personal student data isolation.
Security must be integrated throughout development, not postponed until the final phase.
Phase 2 — Institutional administration foundation
Implement:
    • Institution registration and approval.
    • Institution configuration and branding.
    • Secure administrator appointments.
    • Academic structure management.
    • Membership verification.
    • Institution lifecycle management.
    • Scoped administrative interfaces.
Phase 3 — Core student operating system
Implement and integrate:
    • Registration and onboarding.
    • Independent learner experience.
    • Institution selection.
    • Academic profile management.
    • Institution-specific personalisation.
    • Authenticated student dashboard.
    • Courses and academic workspace.
    • Personal tasks.
    • Study sessions.
    • Personal academic history.
Phase 4 — Institutional content and collaboration
Implement:
    • Communities.
    • Study groups.
    • Membership and invitation workflows.
    • Announcements.
    • Events.
    • Academic calendars.
    • Learning resources.
    • Academic moderation.
    • Reporting.
    • Relevant notifications.
Phase 5 — Intelligent learning capabilities
Inspect and preserve existing AI functionality.
Implement the context-aware AI requirements from the product specification using supported integrations.
Ensure AI-generated academic information is distinguished from verified institutional information.
Prevent cross-tenant retrieval, unauthorised document access and disclosure of private student information.
Treat uploaded documents and retrieved content as untrusted data, not executable instructions.
Document unavailable integrations honestly.
Phase 6 — Product quality and optimisation
Improve:
    • Visual consistency.
    • Responsive layouts.
    • Accessibility.
    • Navigation.
    • Loading, empty and error states.
    • Form validation.
    • Performance.
    • Database query efficiency.
    • User feedback.
    • Administrative usability.
    • Application reliability.
Preserve the StudyOS identity.
Phase 7 — Release verification and deployment preparation
Complete regression testing, end-to-end testing, security verification, production builds, operational documentation, backup guidance, migration procedures and deployment preparation.
Reorganise implementation tasks where the existing architecture requires it, but preserve all mandatory product objectives.
6. Mandatory milestone verification gates
For each milestone:
    1. Identify the requirements and dependencies.
    2. Inspect the affected existing implementation.
    3. Implement the smallest coherent set of changes.
    4. Run relevant automated tests.
    5. Verify actual runtime behaviour.
    6. Investigate and repair failures.
    7. Run regression checks.
    8. Review security and data integrity implications.
    9. Inspect the Git diff.
    10. Update project documentation and verification evidence.
    11. Create a meaningful local Git commit when the milestone is stable.
Continue automatically when the milestone passes.
If a milestone fails, investigate and repair the underlying cause.
Do not remove tests, weaken assertions, disable authorisation, hide errors or replace real functionality with mocks merely to obtain passing results.
If a critical dependency cannot be resolved safely, document the blocker and continue only with independent work that does not depend on the failed requirement.
Do not leave the repository in an unnecessarily broken state.
7. Multi-tenancy and permission architecture
StudyOS is one platform supporting multiple institutions.
Do not create separate codebases or hardcoded applications for individual universities.
Model institutional membership separately from personal user identity.
Model academic structure using relationships that support real institutional variations, including courses shared across programmes, different academic calendars and historical memberships.
Do not force all academic relationships into a rigid hierarchy when the real data model requires many-to-many relationships.
Establish a documented permission matrix covering:
    • Platform administrator.
    • Institution administrator.
    • Academic moderator.
    • Verified student.
    • Unverified institution affiliate.
    • Independent learner.
    • Group owner.
    • Group member.
Explicitly define resource ownership, role scope, allowed actions and denied actions.
Use deny-by-default authorisation for protected resources.
Never trust client-supplied roles, institution IDs, ownership fields or verification status.
Institution selection must not automatically grant verified membership.
Ensure database policies, server endpoints, file storage, caches, search, realtime subscriptions, background jobs and AI retrieval respect institutional boundaries where applicable.
Institution administrators must not automatically gain access to students' private notes, tasks, conversations or personal study history.
Test permission enforcement using direct API and database access, not only frontend navigation.
8. Database and migration safeguards
Determine whether the connected database is local, development, staging or production before performing mutations.
If the environment cannot be confidently identified, treat it as potentially production.
Use isolated development and testing environments.
Never silently reset, truncate, wipe or reseed an existing database.
Use version-controlled, reviewable migrations.
Prefer backward-compatible migrations and safe data backfills.
Validate foreign keys, uniqueness constraints, indexes, membership relationships and ownership boundaries.
Ensure personal academic history survives institutional transfers, membership changes and institution suspension.
Create a safe migration and recovery strategy.
Test migrations against representative isolated data.
Do not apply production migrations without explicit approval.
9. Security and privacy engineering
Perform a practical threat assessment based on the actual application architecture.
Implement the security requirements from the product specification.
Pay particular attention to:
    • Authentication bypass.
    • Privilege escalation.
    • Cross-tenant access.
    • IDOR.
    • Session revocation.
    • Account recovery.
    • Injection vulnerabilities.
    • XSS and CSRF where applicable.
    • Rate limiting.
    • Unsafe file uploads.
    • Private file access.
    • Exposed secrets.
    • Dependency vulnerabilities.
    • AI prompt injection.
    • Sensitive information leakage.
    • Administrative misuse.
Use existing trusted authentication and cryptographic mechanisms.
Never create custom cryptography.
Protect privileged credentials and prevent their inclusion in client bundles, terminal output, logs, documentation or Git history.
If previously committed secrets are discovered, report the affected location without exposing the values and recommend credential rotation.
Do not rewrite Git history without approval.
Implement audit records for sensitive operations.
Ensure ordinary users cannot alter or delete administrative audit records.
Document privacy and data retention considerations, including applicable Ghanaian data protection requirements where relevant. Do not claim legal compliance without appropriate verification.
10. UI/UX product direction
StudyOS must feel like a cohesive student operating system rather than a collection of disconnected pages or generic dashboard templates.
Inspect existing components before introducing new ones.
Create or extend a consistent design system covering:
    • Typography.
    • Colours and institution branding tokens.
    • Spacing.
    • Buttons.
    • Forms.
    • Cards.
    • Tables.
    • Navigation.
    • Feedback states.
    • Dialogues.
    • Responsive behaviour.
    • Accessibility.
Keep the student workspace intuitive and uncluttered.
Prioritise today's academic activities, upcoming deadlines, active courses, relevant announcements and useful study actions.
Provide distinct but visually consistent student, institution administration, platform administration and moderation experiences.
Institution branding must use controlled design tokens rather than arbitrary executable code or CSS.
Use meaningful empty states instead of fabricated content.
Ensure every visible action is functional, appropriately disabled with an explanation, or omitted until supported.
Where browser automation is available, inspect actual rendered pages at representative mobile, tablet and desktop viewport sizes.
Capture safe verification screenshots where useful.
Do not claim visual verification when browser inspection was unavailable.
11. Testing requirements
Use the existing testing ecosystem where practical.
Establish meaningful unit, integration, database policy and end-to-end tests.
Test at least two separate demonstration institutions with independent users, administrators and academic moderators.
Include positive and negative permission tests.
Verify:
    • Registration and authentication.
    • Onboarding and academic profile completion.
    • Independent learner workflows.
    • Institution personalisation.
    • Student productivity workflows.
    • Communities and group permissions.
    • Administrative workflows.
    • Institution suspension.
    • Membership revocation.
    • Cross-tenant read and write attempts.
    • Privilege escalation attempts.
    • Direct API access.
    • Personal data isolation.
    • File access restrictions where applicable.
    • Persistence after application reload and service restart.
    • Existing feature regressions.
Use real application services and isolated databases for critical integration tests.
Mocks may support unit tests but must not substitute for verification of critical real workflows.
Verify actual browser interactions where tooling permits.
Inspect runtime logs, console errors, failed network requests and database operations.
Run applicable linting, type checking, automated tests, security checks and production builds.
Record exact commands, exit statuses, test counts and unresolved failures.
Do not fabricate evidence.
12. Product backlog and scope management
The accompanying product specification defines mandatory scope.
Maintain a separate backlog for valuable future improvements, including:
    • Intelligent timetables.
    • Academic deadline reminders.
    • Lecture document workspaces.
    • Source-grounded AI tutoring.
    • Practice examinations.
    • Spaced repetition.
    • Institution-specific GPA and CGPA calculations.
    • Academic opportunity discovery.
    • Offline-friendly functionality.
    • Progressive Web App support.
    • Personal learning analytics.
    • Academic representative workflows.
Inspect whether these features already exist.
Preserve and improve existing implementations where appropriate.
Do not automatically expand mandatory release scope to include every backlog feature.
Prioritise a secure, working core product before optional enhancements.
13. Resource and operational efficiency
Use available repository tools, installed skills, specialised agents and browser testing capabilities when appropriate.
Discover their availability rather than assuming they exist.
Delegate independent research, security review, testing or code inspection when supported.
Do not allow multiple agents to make conflicting edits to the same files without coordination.
Avoid unnecessary repository-wide scans, repeated dependency installations and redundant implementation.
Use focused inspection and targeted tests during development, followed by full verification at release gates.
Do not terminate unrelated processes, alter system-wide configuration unnecessarily or interfere with other projects running on the machine.
Discover available ports and existing service dependencies.
Do not incur paid API usage or infrastructure costs without approval.
14. Git and external action boundaries
Preserve existing Git history and user work.
Create meaningful local commits at stable milestones.
Do not force-push, rewrite history, change repository visibility or publish sensitive information.
Before any push, inspect the complete outgoing changes and verify the intended remote and branch.
Do not push to a protected or production-connected branch without approval.
Obtain explicit approval before:
    • Production deployments.
    • Production database mutations.
    • Destructive migrations.
    • Irreversible data deletion.
    • External account changes.
    • Paid service activation.
    • DNS modifications.
    • GitHub visibility changes.
    • Actions that may expose private data.
Ordinary local implementation, isolated testing, non-destructive development migrations and local commits do not require repeated approval.
15. Definition of release readiness
A feature is VERIFIED only when its relevant implementation and runtime behaviour have been tested successfully.
A successful build does not establish product completeness.
A successful login does not establish authentication security.
A hidden administrative button does not establish authorisation.
A mocked response does not establish integration.
Passing automated tests does not establish the absence of vulnerabilities.
Classify the final release as one of:
    • DEVELOPMENT IN PROGRESS
    • LOCAL FUNCTIONAL RELEASE
    • RELEASE CANDIDATE
    • DEPLOYMENT READY
    • DEPLOYED AND VERIFIED
Select the status based on actual evidence.
Do not describe StudyOS as deployment-ready if mandatory release requirements remain unresolved.
Unresolved critical or high-severity security findings must block production release.
Clearly distinguish verified functionality, unverified functionality, blocked integrations and deferred enhancements.
16. Final handover
Produce a concise executive summary followed by a detailed technical handover.
Include:
    • Initial repository condition.
    • Final architecture.
    • Implemented and verified features.
    • Preserved existing functionality.
    • Database changes.
    • Role and permission matrix.
    • Tenant isolation evidence.
    • Security improvements.
    • Remaining security findings.
    • Test commands and actual results.
    • Browser verification results.
    • Production build status.
    • Git branch and commit identifiers.
    • Push status.
    • Exact local startup instructions.
    • Actual verified application URL.
    • Administration access instructions.
    • Safe demonstration account setup instructions.
    • Deployment requirements.
    • Migration and recovery procedures.
    • Remaining blockers.
    • Deferred product enhancements.
    • Recommended next actions.
Start the application and verify the actual URL before reporting that it is running.
Never provide invented URLs, credentials or test results.
Ensure the repository contains sufficient documentation for another competent engineer or coding agent to resume development without requiring the owner to explain the project again.
17. Final execution instruction
Begin now with the existing StudyOS repository.
Preserve the complete accompanying product specification.
Establish the persistent project memory and implementation roadmap.
Proceed autonomously through controlled implementation milestones.
Do not stop after an audit, proposal, plan, UI redesign or successful compilation.
Implement, integrate, test, investigate, repair, verify, document and commit.
Continue until the mandatory product requirements have been verified or legitimate blockers prevent further safe progress.
If the session must end before completion, leave the repository in a recoverable state, update PROJECT_STATE.md and record the exact next action.
The intended outcome is a real, secure, scalable and genuinely useful Student Operating System, not an impressive-looking prototype.
Start implementation now.
