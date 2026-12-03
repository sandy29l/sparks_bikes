// Minimal Cloudinary client (signed uploads) with no extra npm packages. Needs Node 18+ (global fetch / FormData / Blob).
//
// Configure with EITHER three variables:
//   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
// or the single connection string Cloudinary shows in its dashboard:
//   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
const crypto = require('crypto');

// Applied to every stored image URL: best format (WebP/AVIF where supported), automatic quality, max 1600px wide.
// Transparent PNGs keep their transparency.
const DELIVERY = 'f_auto,q_auto,w_1600,c_limit';

function creds() {
  let cloud = process.env.CLOUDINARY_CLOUD_NAME;
  let key = process.env.CLOUDINARY_API_KEY;
  let secret = process.env.CLOUDINARY_API_SECRET;
  if ((!cloud || !key || !secret) && process.env.CLOUDINARY_URL) {
    const m = /^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/.exec(process.env.CLOUDINARY_URL.trim());
    if (m) { key = m[1]; secret = m[2]; cloud = m[3]; }
  }
  return cloud && key && secret ? { cloud: cloud.trim(), key: key.trim(), secret: secret.trim() } : null;
}

const isConfigured = () => !!creds();

const sign = (params, secret) =>
  crypto
    .createHash('sha1')
    .update(
      Object.keys(params)
        .filter((k) => params[k] !== undefined && params[k] !== '')
        .sort()
        .map((k) => `${k}=${params[k]}`)
        .join('&') + secret
    )
    .digest('hex');

// Uploads one multer memory file ({ buffer, mimetype, originalname }) and returns its https URL.
async function uploadFile(file, folder = 'motoroyale/bikes') {
  const c = creds();
  if (!c) throw new Error('Cloudinary is not configured');
  const timestamp = Math.floor(Date.now() / 1000);
  const fd = new FormData();
  fd.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname || 'image');
  fd.append('api_key', c.key);
  fd.append('timestamp', String(timestamp));
  fd.append('folder', folder);
  fd.append('signature', sign({ folder, timestamp }, c.secret));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`, { method: 'POST', body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.secure_url) throw new Error(json.error?.message || `Cloudinary upload failed (${res.status})`);
  return json.secure_url.replace('/upload/', `/upload/${DELIVERY}/`);
}

// Turns one of OUR Cloudinary URLs back into its public_id. Returns null for any other URL.
function publicIdFromUrl(url, cloud) {
  const prefix = `https://res.cloudinary.com/${cloud}/image/upload/`;
  if (typeof url !== 'string' || !url.startsWith(prefix)) return null;
  const parts = url.slice(prefix.length).split('/');
  // drop the transformation segment(s) and the version segment, e.g. "f_auto,q_auto,w_1600,c_limit" and "v1712345678"
  while (parts.length > 1 && /^(v\d+|[a-z]{1,3}_[^/]*)$/.test(parts[0])) parts.shift();
  return parts.join('/').replace(/\.[a-z0-9]+$/i, '') || null;
}

// Deletes the images behind these URLs. Best effort: failures are logged, never thrown.
async function destroyUrls(urls = []) {
  const c = creds();
  if (!c) return;
  await Promise.all(
    urls.map(async (u) => {
      const publicId = publicIdFromUrl(u, c.cloud);
      if (!publicId) return;
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const body = new URLSearchParams({
          public_id: publicId,
          timestamp: String(timestamp),
          api_key: c.key,
          signature: sign({ public_id: publicId, timestamp }, c.secret),
        });
        await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/destroy`, { method: 'POST', body });
      } catch (err) {
        console.warn('Cloudinary delete failed:', err.message);
      }
    })
  );
}

module.exports = { isConfigured, uploadFile, destroyUrls, publicIdFromUrl, sign, DELIVERY };
