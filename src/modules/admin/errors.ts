export class AdminError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class AdminValidationError extends AdminError {}

export class AdminNotFoundError extends AdminError {}

export class AdminPersistenceError extends AdminError {}

/** User-facing copy only; raw database and infrastructure details stay in server logs. */
export function toSafeAdminErrorMessage(error: unknown): string {
  if (error instanceof AdminValidationError) {
    return error.message;
  }

  if (error instanceof AdminNotFoundError) {
    return "The requested admin record could not be found.";
  }

  return "The admin action could not be completed. Please try again.";
}
