"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import type { AdminActionState } from "@/components/admin/action-state";
import { getAdminUser } from "@/lib/auth/admin";
import { logger } from "@/lib/observability/logger";
import { AdminError, toSafeAdminErrorMessage } from "@/modules/admin/errors";
import { getAdminService } from "@/modules/admin/server/instance";
import type { UserId } from "@/modules/study/domain";

export async function archiveGroupAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const actorId = await requireAdminActor();
  const groupId = readFormString(formData, "groupId");

  try {
    await getAdminService().archiveGroup({ actorId, groupId });
    revalidateGroupPages();
    return { status: "success", message: "Group archived." };
  } catch (error: unknown) {
    logFailure("group.archive", error);
    return { status: "error", message: toSafeAdminErrorMessage(error) };
  }
}

export async function restoreGroupAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const actorId = await requireAdminActor();
  const groupId = readFormString(formData, "groupId");

  try {
    await getAdminService().restoreGroup({ actorId, groupId });
    revalidateGroupPages();
    return { status: "success", message: "Group restored." };
  } catch (error: unknown) {
    logFailure("group.restore", error);
    return { status: "error", message: toSafeAdminErrorMessage(error) };
  }
}

export async function createMusicTrackAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const actorId = await requireAdminActor();

  try {
    await getAdminService().createMusicTrack({
      actorId,
      id: readFormString(formData, "id"),
      title: readFormString(formData, "title"),
      artist: readFormString(formData, "artist"),
      src: readFormString(formData, "src"),
      mood: readFormString(formData, "mood"),
      sortOrder: readSortOrder(formData),
    });
    revalidateContentPages();
    return { status: "success", message: "Music track added." };
  } catch (error: unknown) {
    logFailure("music_track.create", error);
    return { status: "error", message: toSafeAdminErrorMessage(error) };
  }
}

export async function setMusicTrackActiveAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const actorId = await requireAdminActor();
  const active = readFormString(formData, "active") === "true";

  try {
    await getAdminService().setMusicTrackActive({
      actorId,
      trackId: readFormString(formData, "id"),
      active,
    });
    revalidateContentPages();
    return {
      status: "success",
      message: active ? "Music track activated." : "Music track deactivated.",
    };
  } catch (error: unknown) {
    logFailure("music_track.toggle", error);
    return { status: "error", message: toSafeAdminErrorMessage(error) };
  }
}

export async function createMotivationMessageAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const actorId = await requireAdminActor();

  try {
    await getAdminService().createMotivationMessage({
      actorId,
      message: readFormString(formData, "message"),
      sortOrder: readSortOrder(formData),
    });
    revalidateContentPages();
    return { status: "success", message: "Motivation message added." };
  } catch (error: unknown) {
    logFailure("motivation_message.create", error);
    return { status: "error", message: toSafeAdminErrorMessage(error) };
  }
}

export async function setMotivationMessageActiveAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const actorId = await requireAdminActor();
  const active = readFormString(formData, "active") === "true";

  try {
    await getAdminService().setMotivationMessageActive({
      actorId,
      messageId: readFormString(formData, "id"),
      active,
    });
    revalidateContentPages();
    return {
      status: "success",
      message: active ? "Motivation message activated." : "Motivation message deactivated.",
    };
  } catch (error: unknown) {
    logFailure("motivation_message.toggle", error);
    return { status: "error", message: toSafeAdminErrorMessage(error) };
  }
}

/** Every action re-checks the allowlist; route protection alone is not trusted. */
async function requireAdminActor(): Promise<UserId> {
  const user = await getAdminUser();

  if (user === null) {
    notFound();
  }

  return user.id;
}

function revalidateGroupPages(): void {
  revalidatePath("/admin");
  revalidatePath("/admin/groups");
  revalidatePath("/groups", "layout");
  revalidatePath("/");
}

function revalidateContentPages(): void {
  revalidatePath("/admin");
  revalidatePath("/admin/content");
  revalidatePath("/");
  revalidatePath("/settings");
}

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readSortOrder(formData: FormData): number {
  const parsed = Number(readFormString(formData, "sortOrder"));

  if (!Number.isFinite(parsed)) {
    return 0;
  }

  return Math.trunc(parsed);
}

/** Records only the typed error class and safe message; never form values or raw errors. */
function logFailure(action: string, error: unknown): void {
  const event = `admin.${action}.failed`;
  const context = {
    action,
    message: toSafeAdminErrorMessage(error),
  };

  if (error instanceof AdminError) {
    logger.warn(event, context);
  } else {
    logger.error(event, context);
  }
}
