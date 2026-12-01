import { describe, expect, it } from "vitest";
import { createStructuredLogger, type LogContext } from "@/lib/observability/logger";

function capture(): { readonly logger: ReturnType<typeof createStructuredLogger>; readonly lines: string[] } {
  const lines: string[] = [];
  return {
    logger: createStructuredLogger((line: string) => {
      lines.push(line);
    }),
    lines,
  };
}

function parse(line: string): {
  readonly timestamp: string;
  readonly level: string;
  readonly event: string;
  readonly message: string;
  readonly context: LogContext;
} {
  return JSON.parse(line) as {
    readonly timestamp: string;
    readonly level: string;
    readonly event: string;
    readonly message: string;
    readonly context: LogContext;
  };
}

describe("structured logger", () => {
  it("emits one structured JSON record per event", () => {
    const { logger, lines } = capture();

    logger.info("study.task.created", { taskId: "task-1" });

    expect(lines).toHaveLength(1);
    const record = parse(lines[0] ?? "");
    expect(record.level).toBe("info");
    expect(record.event).toBe("study.task.created");
    expect(record.message).toBe("study.task.created");
    expect(record.context).toEqual({ taskId: "task-1" });
    expect(Number.isNaN(Date.parse(record.timestamp))).toBe(false);
  });

  it("redacts sensitive keys at every depth", () => {
    const { logger, lines } = capture();

    logger.error("auth.sign_in.failed", {
      email: "secret@example.com",
      password: "hunter2",
      nested: { accessToken: "sbp_secret", inviteCode: "ABCDEF123456" },
    });

    const context = parse(lines[0] ?? "").context;
    expect(context).toEqual({
      email: "[redacted]",
      password: "[redacted]",
      nested: { accessToken: "[redacted]", inviteCode: "[redacted]" },
    });
  });

  it("truncates long strings and caps arrays", () => {
    const { logger, lines } = capture();
    const long = "x".repeat(500);

    logger.warn("group.join.failed", {
      detail: long,
      values: Array.from({ length: 30 }, (_unused, index) => index),
    });

    const context = parse(lines[0] ?? "").context;
    expect(String(context.detail)).toHaveLength(201);
    expect(context.values).toHaveLength(20);
  });
});
