import { prisma } from '@config/database';
import { EventType, LogLevel } from '@prisma/client';

export interface LogFilter {
  profileId?: string;
  eventType?: EventType;
  level?: LogLevel;
  destination?: string;
  from?: string;
  to?: string;
  limit: number;
  offset: number;
}

export async function getLogs(filter: LogFilter) {
  const where = {
    ...(filter.profileId && { profileId: filter.profileId }),
    ...(filter.eventType && { eventType: filter.eventType }),
    ...(filter.level && { level: filter.level }),
    ...(filter.destination && { destination: filter.destination }),
    ...((filter.from || filter.to) && {
      timestamp: {
        ...(filter.from && { gte: new Date(filter.from) }),
        ...(filter.to && { lte: new Date(filter.to) }),
      },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.log.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: filter.limit,
      skip: filter.offset,
    }),
    prisma.log.count({ where }),
  ]);

  return { items, total };
}

export async function getLogsForExport(filter: Omit<LogFilter, 'limit' | 'offset'>) {
  const where = {
    ...(filter.profileId && { profileId: filter.profileId }),
    ...(filter.eventType && { eventType: filter.eventType }),
    ...(filter.level && { level: filter.level }),
    ...(filter.destination && { destination: filter.destination }),
    ...((filter.from || filter.to) && {
      timestamp: {
        ...(filter.from && { gte: new Date(filter.from) }),
        ...(filter.to && { lte: new Date(filter.to) }),
      },
    }),
  };

  return prisma.log.findMany({
    where,
    orderBy: { timestamp: 'desc' },
  });
}
