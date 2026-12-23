'use strict';

const ALLOWED_ORIGINS = new Set([
  'https://craftdeck.space',
  'https://www.craftdeck.space',
  'https://craftdeck-minecraft.vercel.app',
  'http://127.0.0.1:42891',
  'http://localhost:42891',
]);

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://craftdeck.space');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = function handler(req, res) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabasePublishableKey = String(
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '',
  ).trim();
  const configured = Boolean(supabaseUrl && supabasePublishableKey);

  const gdriveClientId = String(process.env.GDRIVE_CLIENT_ID || '').trim();
  const gdriveClientSecret = String(process.env.GDRIVE_CLIENT_SECRET || '').trim();
  const googleDriveConfigured = Boolean(gdriveClientId && gdriveClientSecret);

  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  return res.status(200).json({
    configured,
    supabaseUrl: configured ? supabaseUrl : '',
    supabasePublishableKey: configured ? supabasePublishableKey : '',
    googleDriveConfigured,
    googleDriveClientId: googleDriveConfigured ? gdriveClientId : '',
    googleDriveTokenEndpoint: googleDriveConfigured ? 'https://craftdeck.space/api/gdrive-token' : '',
    siteUrl: 'https://craftdeck.space',
    providers: ['email', 'google', 'discord'],
  });
};
