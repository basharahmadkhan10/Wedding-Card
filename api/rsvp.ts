import type { IncomingMessage, ServerResponse } from 'node:http';
import { createAcceptance, listAcceptances } from './_lib/rsvpDb.ts';

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
) {
  try {
    if (req.method === 'GET') {
      const { items, totalCount } = await listAcceptances();
      return sendJson(res, 200, { items, totalCount });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const dua = typeof body.dua === 'string' ? body.dua.trim() : '';

      if (!name || !dua) {
        return sendJson(res, 400, { error: 'Name and Dua are required.' });
      }

      const item = await createAcceptance(name.slice(0, 80), dua.slice(0, 300));
      return sendJson(res, 201, { item });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database request failed';
    return sendJson(res, 500, { error: message });
  }
}
