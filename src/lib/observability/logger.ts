export type LogLevel = "info" | "warn" | "error";

export type LogSink = (line: string) => void;

export interface LogContext {
  readonly [key: string]: unknown;
}

export interface Logger {
  info(event: string, context?: LogContext): void;
  warn(event: string, context?: LogContext): void;
  error(event: string, context?: LogContext): void;
}

const REDACTED = "[redacted]";
const SENSITIVE_KEY = /password|token|secret|email|invite|authorization|cookie|apikey|accesskey/i;
const MAX_DEPTH = 3;
const MAX_ITEMS = 20;
const MAX_STRING_LENGTH = 200;

/** Provider-agnostic structured logger. Call sites never pass raw form values. */
export function createStructuredLogger(
  sink: LogSink = (line: string): void => {
    process.stdout.write(`${line}\n`);
  },
): Logger {
  function emit(level: LogLevel, event: string, context: LogContext = {}): void {
    const record = {
      timestamp: new Date().toISOString(),
      level,
      event,
      message: event,
      context: sanitizeContext(context),
    };
    sink(JSON.stringify(record));
  }

  return {
    info: (event: string, context?: LogContext): void => emit("info", event, context),
    warn: (event: string, context?: LogContext): void => emit("warn", event, context),
    error: (event: string, context?: LogContext): void => emit("error", event, context),
  };
}

export const logger: Logger = createStructuredLogger();

function sanitizeContext(context: LogContext): Record<string, unknown> {
  return sanitizeObject(context, 0);
}

function sanitizeObject(input: Record<string, unknown>, depth: number): Record<string, unknown> {
  if (depth >= MAX_DEPTH) {
    return { truncated: true };
  }

  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    output[key] = SENSITIVE_KEY.test(key) ? REDACTED : sanitizeValue(value, depth + 1);
  }
  return output;
}

function sanitizeValue(value: unknown, depth: number): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return value.length > MAX_STRING_LENGTH
      ? `${value.slice(0, MAX_STRING_LENGTH)}…`
      : value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.slice(0, MAX_ITEMS).map((item: unknown) => sanitizeValue(item, depth));
  }

  if (typeof value === "object") {
    return sanitizeObject(value as Record<string, unknown>, depth);
  }

  return "[unserializable]";
}
