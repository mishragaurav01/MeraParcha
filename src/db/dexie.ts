import Dexie, { type Table } from 'dexie';
import type { Parchi, SavedItem, Shop } from '../types';

export class MeraParchaDB extends Dexie {
  shops!: Table<Shop, string>;
  parchis!: Table<Parchi, string>;
  saved_items!: Table<SavedItem, string>;

  constructor() {
    super('meraparcha_db');
    this.version(1).stores({
      shops: 'id, shop_code, updated_at',
      parchis: 'id, shop_code, bill_number, bill_date, sync_status, is_deleted, is_held, updated_at',
      saved_items: 'id, shop_code, name, usage_count, updated_at',
    });

    // Version-change safety: close gracefully if another tab upgrades the schema
    this.on('versionchange', () => {
      this.close();
    });
  }
}

export const db = new MeraParchaDB();

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`meraparcha:${pin}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash for non-HTTPS local test environments
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function generateShopCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MP-${num}`;
}

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function getNextBillNumber(shopCode: string): Promise<number> {
  const bills = await db.parchis.where('shop_code').equals(shopCode).toArray();
  const maxNum = bills.reduce((max, b) => Math.max(max, b.bill_number || 0), 100);
  return maxNum + 1;
}

export async function upsertSavedItem(
  shopCode: string,
  name: string,
  defaultQty: string,
  lastRate: number
): Promise<void> {
  const cleanName = name.trim();
  if (!cleanName || lastRate <= 0) return;
  const existing = await db.saved_items
    .where('shop_code')
    .equals(shopCode)
    .filter((item) => item.name.toLowerCase() === cleanName.toLowerCase())
    .first();

  const now = new Date().toISOString();
  if (existing) {
    await db.saved_items.update(existing.id, {
      default_qty: defaultQty || existing.default_qty,
      last_rate: Math.round(lastRate),
      usage_count: existing.usage_count + 1,
      updated_at: now,
    });
  } else {
    await db.saved_items.add({
      id: crypto.randomUUID(),
      shop_code: shopCode,
      name: cleanName,
      default_qty: defaultQty || '1',
      last_rate: Math.round(lastRate),
      usage_count: 1,
      updated_at: now,
    });
  }
}
