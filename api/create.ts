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
    const { id, shop_code, pin_hash, shop_name, owner_name, upi_id, language, printer_size } = req.body;

    await pool.query(
      `INSERT INTO shops (id, shop_code, pin_hash, shop_name, owner_name, upi_id, language, printer_size)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (shop_code) DO UPDATE SET
         shop_name = EXCLUDED.shop_name,
         owner_name = EXCLUDED.owner_name,
         upi_id = EXCLUDED.upi_id,
         language = EXCLUDED.language,
         printer_size = EXCLUDED.printer_size,
         updated_at = NOW()`,
      [id, shop_code, pin_hash, shop_name, owner_name ?? null, upi_id ?? null, language ?? 'hi', printer_size ?? '58mm']
    );

    return res.status(200).json({ ok: true, shop_code });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
