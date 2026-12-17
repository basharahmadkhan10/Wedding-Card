import type { IncomingMessage, ServerResponse } from 'node:http';
import { getBlessingCount, incrementBlessingCount } from './_lib/rsvpDb.ts';

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    if (req.method === 'GET') {
      const count = await getBlessingCount();
      return sendJson(res, 200, { count });
    }

    if (req.method === 'POST') {
      const count = await incrementBlessingCount();
      return sendJson(res, 200, { count });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Blessings request failed';
    return sendJson(res, 500, { error: message });
  }
}
