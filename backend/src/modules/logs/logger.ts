import { EventType, LogLevel } from '@prisma/client';
import { prisma } from '@config/database';

type Level = 'info' | 'warn' | 'error';

const levelMap: Record<Level, LogLevel> = {
  info: LogLevel.INFO,
  warn: LogLevel.WARN,
  error: LogLevel.ERROR,
};

interface LogExtra {
  profileId?: string;
  destination?: string;
  result?: string;
  proxyUsed?: string;
  [key: string]: unknown;
}

/**
 * Write a structured log entry to stdout and persist it to the database.
 * DB write is fire-and-forget so it never blocks the caller.
 */
export function logEvent(
  level: Level,
  eventType: EventType,
  message: string,
  extra: LogExtra = {}
): void {
  const { profileId, destination, result, proxyUsed, ...rest } = extra;

  // Always log to stdout
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    eventType,
    message,
    ...(profileId && { profileId }),
    ...(destination && { destination }),
    ...(result && { result }),
    ...(proxyUsed && { proxyUsed }),
    ...(Object.keys(rest).length > 0 && { metadata: rest }),
  };
  console[level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log'](JSON.stringify(entry));

  // Persist to DB (non-blocking)
  prisma.log
    .create({
      data: {
        level: levelMap[level],
        eventType,
        message,
        profileId: profileId ?? null,
        destination: destination ?? null,
        result: result ?? null,
        proxyUsed: proxyUsed ?? null,
        metadata: Object.keys(rest).length > 0 ? (rest as never) : undefined,
      },
    })
    .catch((err: unknown) => {
      // Avoid recursive log errors — just print to stderr
      console.error('[logger] Failed to persist log entry:', err);
    });
}
