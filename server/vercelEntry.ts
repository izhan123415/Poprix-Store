import 'dotenv/config';
import type { Request, Response } from 'express';
import { createApiApp } from './app';

let cachedApp: ReturnType<typeof createApiApp> | null = null;

function getApp() {
  if (!cachedApp) {
    cachedApp = createApiApp();
  }
  return cachedApp;
}

export function handler(req: Request, res: Response): void {
  try {
    const app = getApp();
    app(req, res);
  } catch (err) {
    console.error('[AVOR Vercel Handler Error]', err);
    if (!res.headersSent) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'AVOR API execution failed.',
      });
    }
  }
}

export default handler;
