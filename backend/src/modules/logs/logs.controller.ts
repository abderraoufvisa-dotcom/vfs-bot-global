import { Request, Response, NextFunction } from 'express';
import { getLogs, getLogsForExport } from './logs.service';
import { buildCsvLine } from '@utils/csvExport';

export async function listLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await getLogs({
      profileId: req.query.profileId as string | undefined,
      eventType: req.query.eventType as never,
      level: req.query.level as never,
      destination: req.query.destination as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
      limit: req.query.limit ? Number(req.query.limit) : 100,
      offset: req.query.offset ? Number(req.query.offset) : 0,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function exportLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const logs = await getLogsForExport({
      profileId: req.query.profileId as string | undefined,
      eventType: req.query.eventType as never,
      level: req.query.level as never,
      destination: req.query.destination as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
    });

    const format = (req.query.format as string) ?? 'csv';
    const headers = ['id', 'timestamp', 'level', 'eventType', 'message', 'profileId', 'destination', 'result', 'proxyUsed'];

    if (format === 'txt') {
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', 'attachment; filename="logs.txt"');
      const lines = logs.map(
        (l) =>
          `[${l.timestamp.toISOString()}] [${l.level}] [${l.eventType}] ${l.message}` +
          (l.destination ? ` dest=${l.destination}` : '') +
          (l.profileId ? ` profileId=${l.profileId}` : '')
      );
      res.send(lines.join('\n'));
    } else {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="logs.csv"');
      const rows = logs.map((l) => ({
        id: l.id,
        timestamp: l.timestamp.toISOString(),
        level: l.level,
        eventType: l.eventType,
        message: l.message,
        profileId: l.profileId ?? '',
        destination: l.destination ?? '',
        result: l.result ?? '',
        proxyUsed: l.proxyUsed ?? '',
      }));
      const csvLines = [
        headers.join(','),
        ...rows.map((r) => buildCsvLine(r, headers)),
      ];
      res.send(csvLines.join('\n'));
    }
  } catch (err) {
    next(err);
  }
}
