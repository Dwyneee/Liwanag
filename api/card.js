// Vercel: serves a sky's saved share picture, or the general one
const API = 'https://hbfdtcomkyvdsiojfwso.supabase.co/rest/v1/rpc/get_card';
const KEY = 'sb_publishable_nCtYNSU8IWI0AUnQcmV57Q_beXFeKYZ';

module.exports = async (req, res) => {
  try {
    const reply = await fetch(API, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_slug: String(req.query.name || '').replace(/\.jpg$/, '') })
    });
    const data = reply.ok ? await reply.json() : null;
    if (data) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.end(Buffer.from(data, 'base64'));
    }
  } catch (e) {}
  res.statusCode = 302;
  res.setHeader('Location', '/og.jpg');
  res.end();
};
