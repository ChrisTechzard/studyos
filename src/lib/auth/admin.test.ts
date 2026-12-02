import { describe, expect, it } from "vitest";
import { isAdminUser, parseAdminAllowlist } from "@/lib/auth/admin";

describe("admin allowlist", () => {
  it("parses comma-separated ids and emails, ignoring blanks and whitespace", () => {
    const allowlist = parseAdminAllowlist(" user-1, user-2 ,, ", " Admin@StudyOS.app , second@studyos.app ");

    expect([...allowlist.userIds]).toEqual(["user-1", "user-2"]);
    expect([...allowlist.emails]).toEqual(["admin@studyos.app", "second@studyos.app"]);
  });

  it("matches ids exactly and emails case-insensitively", () => {
    const allowlist = parseAdminAllowlist("user-1", "admin@studyos.app");

    expect(isAdminUser({ id: "user-1", email: "student@studyos.app" }, allowlist)).toBe(true);
    expect(isAdminUser({ id: "user-10", email: "student@studyos.app" }, allowlist)).toBe(false);
    expect(isAdminUser({ id: "user-2", email: "ADMIN@studyos.app" }, allowlist)).toBe(true);
    expect(isAdminUser({ id: "user-2", email: "nobody@studyos.app" }, allowlist)).toBe(false);
  });

  it("denies everyone when the allowlist is empty", () => {
    const allowlist = parseAdminAllowlist(undefined, "");

    expect(isAdminUser({ id: "user-1", email: "admin@studyos.app" }, allowlist)).toBe(false);
  });
});
