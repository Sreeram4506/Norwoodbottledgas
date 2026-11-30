import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectDB } from '../server/db.js';
import { ensureAdminSeeded } from '../server/seed.js';
import app from '../server/index.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    await connectDB();
    // Unlike the dev/standalone entrypoints, the serverless path has no startup
    // step, so without this the default admin account never exists on the
    // deployed site and admin login always fails.
    await ensureAdminSeeded();
  } catch (err) {
    console.error('[api] Database connection failed:', err);
    res.status(500).json({ error: 'Database is not configured. Check server logs for details.' });
    return;
  }
  // Express apps are plain (req, res) request listeners, so we can hand the
  // Vercel request/response straight to it.
  return (app as unknown as (req: VercelRequest, res: VercelResponse) => void)(req, res);
}
