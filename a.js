// Vercel: gives each /a/code link its own preview picture and title
const API = 'https://hbfdtcomkyvdsiojfwso.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_nCtYNSU8IWI0AUnQcmV57Q_beXFeKYZ';

module.exports = async (req, res) => {
  const origin = 'https://' + req.headers.host;
  const code = String(req.query.code || '').replace(/[^a-z0-9-]/gi, '');
  let html = await (await fetch(origin + '/index.html')).text();

  let name = '';
  try {
    const sky = await fetch(API + 'sky_info', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_slug: code })
    });
    name = (await sky.json())?.[0]?.owner_name || '';
  } catch (e) {}

  const safe = text => text.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const set = (tag, value) => {
    html = html.replace(new RegExp(`(<meta (?:property|name)="${tag}" content=")[^"]*`), (all, start) => start + safe(value));
  };
  const title = name ? `${name}’s lantern sky` : 'Liwanag · Send me a little light';
  const image = `${origin}/card/${code}.jpg`;
  set('og:url', `${origin}/a/${code}`); // otherwise some apps preview the home page instead
  set('og:title', title);
  set('twitter:title', title);
  set('og:image', image);
  set('og:image:secure_url', image);
  set('twitter:image', image);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
};
