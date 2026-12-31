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
    const { shop, parchis = [], saved_items = [] } = req.body;

    if (shop) {
      await pool.query(
        `INSERT INTO shops (id, shop_code, pin_hash, shop_name, owner_name, upi_id, language, printer_size)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (shop_code) DO UPDATE SET
           pin_hash = EXCLUDED.pin_hash,
           shop_name = EXCLUDED.shop_name,
           owner_name = EXCLUDED.owner_name,
           upi_id = EXCLUDED.upi_id,
           language = EXCLUDED.language,
           printer_size = EXCLUDED.printer_size,
           updated_at = NOW()`,
        [
          shop.id,
          shop.shop_code,
          shop.pin_hash,
          shop.shop_name,
          shop.owner_name ?? null,
          shop.upi_id ?? null,
          shop.language ?? 'hi',
          shop.printer_size ?? '58mm',
        ]
      );
    }

    for (const p of parchis) {
      await pool.query(
        `INSERT INTO parchis (id, shop_code, bill_number, bill_date, customer_name, customer_phone, items, total_amount, payment_status, is_held, is_deleted, created_at, updated_at, server_updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13, NOW())
         ON CONFLICT (id) DO UPDATE SET
           customer_name = EXCLUDED.customer_name,
           customer_phone = EXCLUDED.customer_phone,
           items = EXCLUDED.items,
           total_amount = EXCLUDED.total_amount,
           payment_status = EXCLUDED.payment_status,
           is_held = EXCLUDED.is_held,
           is_deleted = EXCLUDED.is_deleted,
           updated_at = EXCLUDED.updated_at,
           server_updated_at = NOW()`,
        [
          p.id,
          p.shop_code,
          p.bill_number,
          p.bill_date,
          p.customer_name ?? null,
          p.customer_phone ?? null,
          JSON.stringify(p.items),
          p.total_amount,
          p.payment_status,
          Boolean(p.is_held),
          Boolean(p.is_deleted),
          p.created_at,
          p.updated_at,
        ]
      );
    }

    for (const item of saved_items) {
      await pool.query(
        `INSERT INTO saved_items (id, shop_code, name, default_qty, last_rate, usage_count, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO UPDATE SET
           default_qty = EXCLUDED.default_qty,
           last_rate = EXCLUDED.last_rate,
           usage_count = EXCLUDED.usage_count,
           updated_at = EXCLUDED.updated_at`,
        [item.id, item.shop_code, item.name, item.default_qty, item.last_rate, item.usage_count, item.updated_at]
      );
    }

    return res.status(200).json({ ok: true, synced_count: parchis.length, server_updated_at: new Date().toISOString() });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
