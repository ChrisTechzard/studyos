import { describe, expect, it } from "vitest";
import { UserIdSchema } from "@/modules/study/domain";
import { getStudyService } from "@/modules/study/server/instance";

const RUN = process.env.RUN_INTEGRATION_TESTS === "1";
const OWNER_ID = process.env.STUDYOS_INTEGRATION_OWNER_ID;

const describeIntegration = RUN && OWNER_ID ? describe : describe.skip;

describeIntegration("study Postgres integration", () => {
  it("creates, completes, and tracks a focus session for the owner", async () => {
    const ownerId = UserIdSchema.parse(OWNER_ID);
    const service = getStudyService();
    const stamp = Date.now();
    const dueAt = new Date().toISOString();

    const task = await service.createTask({
      ownerId,
      title: `Integration task ${stamp}`,
      notes: "Created by gated integration test",
      dueAt,
    });

    expect(task.ownerId).toBe(ownerId);
    expect(task.completedAt).toBeNull();

    const session = await service.startSession({
      ownerId,
      title: `Integration focus ${stamp}`,
      taskId: task.id,
    });
    expect(session.endedAt).toBeNull();

    const ended = await service.endSession({ ownerId, sessionId: session.id });
    expect(ended.endedAt).not.toBeNull();

    const completed = await service.completeTask({ ownerId, taskId: task.id });
    expect(completed.completedAt).not.toBeNull();

    const dashboard = await service.getDashboard(ownerId);
    expect(dashboard.ownerId).toBe(ownerId);
    expect(dashboard.todayTasks.some((item) => item.id === task.id)).toBe(true);
  });
});
