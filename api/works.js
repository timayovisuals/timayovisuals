import { put, list } from '@vercel/blob';
import { blobToken } from './_token.js';

const KEY = 'works.json';

async function read() {
  const { blobs } = await list({ prefix: KEY, token: blobToken() });
  const b = blobs.find((x) => x.pathname === KEY);
  if (!b) return [];
  const r = await fetch(b.url + '?t=' + Date.now());
  return r.json();
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(await read());
    }
    if (req.method === 'POST') {
      const { password, works, check } = req.body || {};
      if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Wrong password' });
      }
      if (check) return res.status(200).json({ ok: true });
      await put(KEY, JSON.stringify(works || []), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 0,
        token: blobToken()
      });
      return res.status(200).json({ ok: true });
    }
    res.status(405).end();
  } catch (e) {
    if (req.method === 'GET') return res.status(200).json([]);
    res.status(500).json({ error: e.message });
  }
}
