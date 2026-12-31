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
    const { id, shop_code, pin_hash, shop_name, owner_name, upi_id, language, printer_size } = req.body;

    await sql`
      INSERT INTO shops (id, shop_code, pin_hash, shop_name, owner_name, upi_id, language, printer_size)
      VALUES (${id}, ${shop_code}, ${pin_hash}, ${shop_name}, ${owner_name ?? null}, ${upi_id ?? null}, ${language ?? 'hi'}, ${printer_size ?? '58mm'})
      ON CONFLICT (shop_code) DO UPDATE SET
        shop_name = EXCLUDED.shop_name,
        owner_name = EXCLUDED.owner_name,
        upi_id = EXCLUDED.upi_id,
        language = EXCLUDED.language,
        printer_size = EXCLUDED.printer_size,
        updated_at = NOW()
    `;

    return res.status(200).json({ ok: true, shop_code });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal error' });
  }
}
