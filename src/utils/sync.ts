import { db } from '../db/dexie';
import type { Parchi, SavedItem, Shop } from '../types';

const SYNC_TIMEOUT_MS = 15000;

async function fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SYNC_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function syncPendingToNeon(shopCode: string): Promise<{ ok: boolean; syncedCount: number; error?: string }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, syncedCount: 0, error: 'offline' };
  }

  const shop = await db.shops.where('shop_code').equals(shopCode).first();
  if (!shop) return { ok: false, syncedCount: 0, error: 'no_shop' };

  const pendingParchis = await db.parchis
    .where('shop_code')
    .equals(shopCode)
    .filter((p) => p.sync_status === 'pending')
    .toArray();

  const savedItems = await db.saved_items.where('shop_code').equals(shopCode).toArray();

  try {
    const res = await fetchWithTimeout('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shop, parchis: pendingParchis, saved_items: savedItems }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: false, syncedCount: 0, error: data.error || `HTTP ${res.status}` };
    }

    const data = await res.json();
    const serverTime = data.server_updated_at || new Date().toISOString();

    await db.transaction('rw', db.parchis, async () => {
      for (const p of pendingParchis) {
        await db.parchis.update(p.id, {
          sync_status: 'synced',
          server_updated_at: serverTime,
        });
      }
    });

    return { ok: true, syncedCount: pendingParchis.length };
  } catch (err: any) {
    return { ok: false, syncedCount: 0, error: err?.message || 'network_error' };
  }
}

export async function restoreShopFromNeon(
  shopCode: string,
  pinHash: string
): Promise<{ ok: boolean; shop?: Shop; locked_until?: string; error?: string }> {
  try {
    const res = await fetchWithTimeout('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shop_code: shopCode.trim().toUpperCase(), pin_hash: pinHash }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, locked_until: data.locked_until, error: data.error || 'Restore failed' };
    }

    const { shop, parchis = [], saved_items = [] } = data as {
      shop: Shop;
      parchis: Parchi[];
      saved_items: SavedItem[];
    };

    await db.transaction('rw', db.shops, db.parchis, db.saved_items, async () => {
      await db.shops.clear();
      await db.shops.put(shop);
      for (const p of parchis) {
        await db.parchis.put({ ...p, sync_status: 'synced' });
      }
      for (const item of saved_items) {
        await db.saved_items.put(item);
      }
    });

    return { ok: true, shop };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network unavailable' };
  }
}
