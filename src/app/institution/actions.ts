"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import type { AdminActionState } from "@/components/admin/action-state";
import { getCurrentUser } from "@/lib/auth/session";
import { getInstitutionService } from "@/modules/institution/server/instance";
import { toSafeInstitutionErrorMessage } from "@/modules/institution/errors";

export async function setMembershipStatusAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const user = await getCurrentUser();
  if (!user) notFound();
  try {
    await getInstitutionService().setMembershipStatus({
      actorId: user.id,
      actorEmail: user.email,
      institutionId: String(formData.get("institutionId") ?? ""),
      userId: String(formData.get("userId") ?? ""),
      status: String(formData.get("status") ?? ""),
    });
    revalidatePath("/institution");
    return { status: "success", message: "Membership updated." };
  } catch (error) {
    return { status: "error", message: toSafeInstitutionErrorMessage(error) };
  }
}

export async function createAcademicUnitAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const user = await getCurrentUser();
  if (!user) notFound();
  try {
    await getInstitutionService().createAcademicUnit({
      actorId: user.id,
      actorEmail: user.email,
      institutionId: String(formData.get("institutionId") ?? ""),
      kind: String(formData.get("kind") ?? ""),
      name: String(formData.get("name") ?? ""),
      facultyId: String(formData.get("facultyId") ?? "") || undefined,
      departmentId: String(formData.get("departmentId") ?? "") || undefined,
    });
    revalidatePath("/institution");
    return { status: "success", message: "Academic unit created." };
  } catch (error) {
    return { status: "error", message: toSafeInstitutionErrorMessage(error) };
  }
}
