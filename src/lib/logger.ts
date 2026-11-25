type LogLevel = "warn" | "error";

// Minimal structured server-side logger. Emits a single JSON line per entry so
// log aggregators can parse it. Never pass PII or secrets in `meta`.
function emit(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>
) {
  const entry = meta ? { level, message, ...meta } : { level, message };
  if (level === "error") console.error(JSON.stringify(entry));
  else console.warn(JSON.stringify(entry));
}

export const logger = {
  warn: (message: string, meta?: Record<string, unknown>) =>
    emit("warn", message, meta),
  error: (message: string, meta?: Record<string, unknown>) =>
    emit("error", message, meta),
};
