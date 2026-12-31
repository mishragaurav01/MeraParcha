import { neon } from '@neondatabase/serverless';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return res.status(503).json({ error: 'DATABASE_URL not configured', offline: true });
  }

  try {
    const sql = neon(databaseUrl);
    const { shop_code, pin_hash } = req.body;

    const shops = await sql`
      SELECT * FROM shops WHERE shop_code = ${String(shop_code).toUpperCase()} LIMIT 1
    `;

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
      await sql`
        UPDATE shops
        SET failed_attempts = ${nextAttempts}, locked_until = ${lockedUntil}
        WHERE id = ${shop.id}
      `;
      return res.status(401).json({
        error: 'Invalid PIN',
        failed_attempts: nextAttempts,
        locked_until: lockedUntil,
      });
    }

    await sql`
      UPDATE shops SET failed_attempts = 0, locked_until = NULL WHERE id = ${shop.id}
    `;

    const parchis = await sql`
      SELECT * FROM parchis WHERE shop_code = ${shop.shop_code} ORDER BY bill_number DESC
    `;
    const saved_items = await sql`
      SELECT * FROM saved_items WHERE shop_code = ${shop.shop_code} ORDER BY usage_count DESC
    `;

    return res.status(200).json({ ok: true, shop, parchis, saved_items });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
