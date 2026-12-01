"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { AuthActionState } from "@/components/auth/action-state";
import { isAuthConfigured } from "@/lib/env";
import { logger } from "@/lib/observability/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const CONFIG_ERROR = "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.";
const GENERIC_ERROR = "Authentication failed. Please try again.";

export async function signInAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isAuthConfigured()) {
    logger.error("auth.sign_in.failed", { reason: "not_configured" });
    return { status: "error", message: CONFIG_ERROR };
  }

  const email = readFormString(formData, "email");
  const password = readFormString(formData, "password");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error !== null) {
    logger.warn("auth.sign_in.failed", { status: error.status });
    return { status: "error", message: toAuthMessage(error.message) };
  }

  logger.info("auth.sign_in.succeeded");
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signUpAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isAuthConfigured()) {
    logger.error("auth.sign_up.failed", { reason: "not_configured" });
    return { status: "error", message: CONFIG_ERROR };
  }

  const email = readFormString(formData, "email");
  const password = readFormString(formData, "password");
  const displayName = readFormString(formData, "displayName");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });

  if (error !== null) {
    logger.warn("auth.sign_up.failed", { status: error.status });
    return { status: "error", message: toAuthMessage(error.message) };
  }

  if (data.session === null) {
    logger.info("auth.sign_up.confirmation_required");
    return { status: "success", message: "Account created. Check your email to confirm, then sign in." };
  }

  logger.info("auth.sign_up.succeeded");
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOutAction(): Promise<void> {
  if (isAuthConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  logger.info("auth.sign_out.succeeded");
  revalidatePath("/", "layout");
  redirect("/login");
}

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function toAuthMessage(message: string): string {
  return message.length > 0 ? message : GENERIC_ERROR;
}
