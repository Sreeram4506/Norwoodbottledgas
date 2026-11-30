import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectDB } from '../server/db.js';
import { ensureAdminSeeded } from '../server/seed.js';
import app from '../server/index.js';

// Single fixed serverless function for the whole API. A `vercel.json` rewrite
// sends every `/api/*` request here (including nested paths like
// `/api/auth/login`), which a `[...path]` catch-all file did NOT reliably match
// on Vercel — nested routes returned a platform 404 and never reached Express,
// breaking all auth/admin endpoints. Express then routes by the original URL.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    await connectDB();
    // The serverless path has no startup step (unlike dev-server.ts / start.ts),
    // so without this the default admin account never exists on the deployed
    // site and admin login always fails.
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
