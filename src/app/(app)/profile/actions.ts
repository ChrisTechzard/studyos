"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import type { AdminActionState } from "@/components/admin/action-state";
import { getCurrentUser } from "@/lib/auth/session";
import { getInstitutionService } from "@/modules/institution/server/instance";
import { toSafeInstitutionErrorMessage } from "@/modules/institution/errors";

export async function updateAcademicProfileAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const user = await getCurrentUser();
  if (!user) notFound();
  try {
    await getInstitutionService().updateAcademicProfile({
      userId: user.id,
      institutionId: String(formData.get("institutionId") ?? ""),
      faculty: String(formData.get("faculty") ?? ""),
      department: String(formData.get("department") ?? ""),
      programme: String(formData.get("programme") ?? ""),
      academicLevel: String(formData.get("academicLevel") ?? ""),
      academicYear: String(formData.get("academicYear") ?? ""),
      semester: String(formData.get("semester") ?? ""),
    });
    revalidatePath("/profile");
    revalidatePath("/");
    return { status: "success", message: "Academic profile saved." };
  } catch (error) {
    return { status: "error", message: toSafeInstitutionErrorMessage(error) };
  }
}
