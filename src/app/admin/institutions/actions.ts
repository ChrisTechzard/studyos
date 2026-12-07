"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import type { AdminActionState } from "@/components/admin/action-state";
import { getAdminUser } from "@/lib/auth/admin";
import { getInstitutionService } from "@/modules/institution/server/instance";
import { toSafeInstitutionErrorMessage } from "@/modules/institution/errors";

export async function createInstitutionAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const user = await getAdminUser();
  if (!user) notFound();
  try {
    await getInstitutionService().createInstitution({
      actorId: user.id,
      actorEmail: user.email,
      name: String(formData.get("name") ?? ""),
      slug: String(formData.get("slug") ?? ""),
      shortName: String(formData.get("shortName") ?? ""),
      isDemo: formData.get("isDemo") === "on",
    });
    revalidatePath("/admin/institutions");
    return { status: "success", message: "Institution created." };
  } catch (error) {
    return { status: "error", message: toSafeInstitutionErrorMessage(error) };
  }
}

export async function setInstitutionStatusAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const user = await getAdminUser();
  if (!user) notFound();
  try {
    await getInstitutionService().setInstitutionStatus({
      actorId: user.id,
      actorEmail: user.email,
      institutionId: String(formData.get("institutionId") ?? ""),
      status: String(formData.get("status") ?? ""),
    });
    revalidatePath("/admin/institutions");
    return { status: "success", message: "Institution status updated." };
  } catch (error) {
    return { status: "error", message: toSafeInstitutionErrorMessage(error) };
  }
}

export async function assignInstitutionAdminAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const user = await getAdminUser();
  if (!user) notFound();
  try {
    await getInstitutionService().assignInstitutionAdmin({
      actorId: user.id,
      actorEmail: user.email,
      institutionId: String(formData.get("institutionId") ?? ""),
      userId: String(formData.get("userId") ?? ""),
    });
    revalidatePath("/admin/institutions");
    return { status: "success", message: "Institution admin assigned." };
  } catch (error) {
    return { status: "error", message: toSafeInstitutionErrorMessage(error) };
  }
}

