import { getPool } from './_db';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ error: 'DATABASE_URL not configured', offline: true });
  }

  try {
    const pool = getPool();
    const { shop_code, pin_hash } = req.body;

    const { rows: shops } = await pool.query(
      `SELECT * FROM shops WHERE shop_code = $1 LIMIT 1`,
      [String(shop_code).toUpperCase()]
    );

    if (shops.length === 0) {
      return res.status(404).json({ error: 'Shop code not found' });
    }

    const shop = shops[0];
    if (shop.locked_until && new Date(shop.locked_until) > new Date()) {
      return res.status(429).json({
        error: 'Too many failed attempts. Try again later.',
        locked_until: shop.locked_until,
      });
    }

    if (shop.pin_hash !== pin_hash) {
      const nextAttempts = (shop.failed_attempts || 0) + 1;
      const lockedUntil = nextAttempts >= 5 ? new Date(Date.now() + 5 * 60 * 1000).toISOString() : null;
      await pool.query(
        `UPDATE shops SET failed_attempts = $1, locked_until = $2 WHERE id = $3`,
        [nextAttempts, lockedUntil, shop.id]
      );
      return res.status(401).json({
        error: 'Invalid PIN',
        failed_attempts: nextAttempts,
        locked_until: lockedUntil,
      });
    }

    await pool.query(`UPDATE shops SET failed_attempts = 0, locked_until = NULL WHERE id = $1`, [shop.id]);

    const { rows: parchis } = await pool.query(
      `SELECT * FROM parchis WHERE shop_code = $1 ORDER BY bill_number DESC`,
      [shop.shop_code]
    );
    const { rows: saved_items } = await pool.query(
      `SELECT * FROM saved_items WHERE shop_code = $1 ORDER BY usage_count DESC`,
      [shop.shop_code]
    );

    return res.status(200).json({ ok: true, shop, parchis, saved_items });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
