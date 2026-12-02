import { notFound, redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "@/lib/auth/session";

export interface AdminAllowlist {
  readonly userIds: ReadonlySet<string>;
  readonly emails: ReadonlySet<string>;
}

export function parseAdminAllowlist(
  userIdsRaw?: string,
  emailsRaw?: string,
): AdminAllowlist {
  return {
    userIds: toSet(userIdsRaw, (value) => value),
    emails: toSet(emailsRaw, (value) => value.toLowerCase()),
  };
}

/** Operators are configured by environment allowlists; an empty list grants nobody. */
export function isAdminUser(
  user: { readonly id: string; readonly email: string },
  allowlist: AdminAllowlist = parseAdminAllowlist(
    process.env.STUDYOS_ADMIN_USER_IDS,
    process.env.STUDYOS_ADMIN_EMAILS,
  ),
): boolean {
  return allowlist.userIds.has(user.id)
    || (user.email.length > 0 && allowlist.emails.has(user.email.toLowerCase()));
}

export async function getAdminUser(): Promise<CurrentUser | null> {
  const user = await getCurrentUser();

  if (user === null || !isAdminUser(user)) {
    return null;
  }

  return user;
}

/** Route guard: unauthenticated users sign in; authenticated non-operators see a 404. */
export async function requireAdminPage(): Promise<CurrentUser> {
  const user = await getCurrentUser();

  if (user === null) {
    redirect("/login");
  }

  if (!isAdminUser(user)) {
    notFound();
  }

  return user;
}

function toSet(
  raw: string | undefined,
  normalize: (value: string) => string,
): ReadonlySet<string> {
  const values = (raw ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0)
    .map(normalize);

  return new Set(values);
}
