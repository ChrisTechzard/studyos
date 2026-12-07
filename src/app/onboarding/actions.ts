"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedOwnerId } from "@/lib/auth/session";
import { getInstitutionService } from "@/modules/institution/server/instance";
import { toSafeInstitutionErrorMessage } from "@/modules/institution/errors";

export type OnboardingState = { status: "idle" | "error"; message?: string };
export const INITIAL_ONBOARDING_STATE: OnboardingState = { status: "idle" };

export async function joinInstitutionAction(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const userId = await getAuthenticatedOwnerId();
  try {
    await getInstitutionService().joinInstitution({ userId, institutionId: String(formData.get("institutionId") ?? "") });
  } catch (error) {
    return { status: "error", message: toSafeInstitutionErrorMessage(error) };
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function independentLearnerAction(): Promise<void> {
  const userId = await getAuthenticatedOwnerId();
  await getInstitutionService().setIndependentLearner(userId);
  revalidatePath("/", "layout");
  redirect("/");
}
