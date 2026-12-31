import { db } from '../db/dexie';
import type { BackupPayload } from '../types';

export async function exportShopBackup(shopCode: string): Promise<BackupPayload | null> {
  const shop = await db.shops.where('shop_code').equals(shopCode).first();
  if (!shop) return null;

  const parchis = await db.parchis.where('shop_code').equals(shopCode).toArray();
  const saved_items = await db.saved_items.where('shop_code').equals(shopCode).toArray();

  return {
    version: 1,
    exported_at: new Date().toISOString(),
    shop,
    parchis,
    saved_items,
  };
}

export function validateBackupPayload(data: unknown): data is BackupPayload {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  if (obj.version !== 1) return false;
  if (!obj.shop || typeof obj.shop !== 'object') return false;
  const shop = obj.shop as Record<string, unknown>;
  if (typeof shop.shop_code !== 'string' || typeof shop.shop_name !== 'string') return false;
  if (!Array.isArray(obj.parchis) || !Array.isArray(obj.saved_items)) return false;
  return true;
}

export async function importShopBackup(rawJson: string): Promise<{ ok: boolean; count?: number; error?: string }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON file' };
  }

  if (!validateBackupPayload(parsed)) {
    return { ok: false, error: 'Invalid MeraParcha backup schema' };
  }

  await db.transaction('rw', db.shops, db.parchis, db.saved_items, async () => {
    await db.shops.clear();
    await db.shops.put(parsed.shop);
    for (const p of parsed.parchis) {
      await db.parchis.put(p);
    }
    for (const item of parsed.saved_items) {
      await db.saved_items.put(item);
    }
  });

  return { ok: true, count: parsed.parchis.length };
}
