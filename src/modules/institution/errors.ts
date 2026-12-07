export class InstitutionError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export class InstitutionNotFoundError extends InstitutionError {
  constructor(message = "Institution not found.") {
    super("INSTITUTION_NOT_FOUND", message, 404);
  }
}

export class InstitutionAuthorizationError extends InstitutionError {
  constructor(message = "You do not have access to this institution.") {
    super("INSTITUTION_FORBIDDEN", message, 403);
  }
}

export class InstitutionConflictError extends InstitutionError {
  constructor(message = "Institution request conflicts with existing data.") {
    super("INSTITUTION_CONFLICT", message, 409);
  }
}

export function toSafeInstitutionErrorMessage(error: unknown): string {
  if (error instanceof InstitutionError) return error.message;
  return "We couldn't complete that request. Please try again.";
}
