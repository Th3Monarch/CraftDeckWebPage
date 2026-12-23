'use strict';

const { applyCors, applySecurityHeaders } = require('./_lib/security');

module.exports = function handler(req, res) {
  applySecurityHeaders(res);
  applyCors(req, res, { methods: 'GET, OPTIONS', headers: 'Content-Type' });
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
