import { db, getTodayDateStr, hashPin } from '../db/dexie';
import type { Language, Shop } from '../types';

export async function seedDemoShop(lang: Language): Promise<Shop> {
  const now = new Date().toISOString();
  const today = getTodayDateStr();
  const shopCode = 'MP-4829';

  const demoShop: Shop = {
    id: crypto.randomUUID(),
    shop_code: shopCode,
    pin_hash: await hashPin('1234'),
    shop_name: lang === 'hi' ? 'गुप्ता जनरल स्टोर (डेमो)' : 'Gupta General Store (Demo)',
    owner_name: lang === 'hi' ? 'राजेश गुप्ता' : 'Rajesh Gupta',
    upi_id: 'gupta.store@ybl',
    language: lang,
    printer_size: '58mm',
    failed_attempts: 0,
    locked_until: null,
    created_at: now,
    updated_at: now,
  };

  const demoSavedItems = [
    { name: 'Cheeni', default_qty: '1kg', last_rate: 45, usage_count: 18 },
    { name: 'Aata', default_qty: '5kg', last_rate: 210, usage_count: 15 },
    { name: 'Chaipatti', default_qty: '250g', last_rate: 80, usage_count: 12 },
    { name: 'Sarson Tel', default_qty: '1L', last_rate: 150, usage_count: 10 },
    { name: 'Arhar Daal', default_qty: '1kg', last_rate: 140, usage_count: 8 },
    { name: 'Sabun', default_qty: '1', last_rate: 40, usage_count: 7 },
  ];

  const demoParchis = [
    {
      id: crypto.randomUUID(),
      shop_code: shopCode,
      bill_number: 102,
      bill_date: today,
      customer_name: 'Ramesh Sharma',
      items: [
        { id: crypto.randomUUID(), name: 'Cheeni', qty: '1kg', rate: 68, total: 68 },
        { id: crypto.randomUUID(), name: 'Chaipatti', qty: '250g', rate: 80, total: 80 },
        { id: crypto.randomUUID(), name: 'Sabun', qty: '1', rate: 40, total: 40 },
      ],
      total_amount: 188,
      payment_status: 'paid_cash' as const,
      is_held: false,
      is_deleted: false,
      sync_status: 'pending' as const,
      created_at: now,
      updated_at: now,
    },
    {
      id: crypto.randomUUID(),
      shop_code: shopCode,
      bill_number: 101,
      bill_date: today,
      customer_name: 'Suresh Kirana',
      items: [
        { id: crypto.randomUUID(), name: 'Aata', qty: '10kg', rate: 420, total: 420 },
        { id: crypto.randomUUID(), name: 'Arhar Daal', qty: '2kg', rate: 250, total: 250 },
      ],
      total_amount: 670,
      payment_status: 'unpaid' as const,
      is_held: false,
      is_deleted: false,
      sync_status: 'pending' as const,
      created_at: now,
      updated_at: now,
    },
    {
      id: crypto.randomUUID(),
      shop_code: shopCode,
      bill_number: 103,
      bill_date: today,
      customer_name: 'Customer #2',
      items: [
        { id: crypto.randomUUID(), name: 'Sarson Tel', qty: '1L', rate: 150, total: 150 },
        { id: crypto.randomUUID(), name: 'Namak', qty: '1 pkt', rate: 30, total: 30 },
      ],
      total_amount: 180,
      payment_status: 'paid_cash' as const,
      is_held: true,
      is_deleted: false,
      sync_status: 'pending' as const,
      created_at: now,
      updated_at: now,
    },
  ];

  await db.transaction('rw', db.shops, db.parchis, db.saved_items, async () => {
    await db.shops.clear();
    await db.parchis.clear();
    await db.saved_items.clear();
    await db.shops.put(demoShop);
    for (const p of demoParchis) {
      await db.parchis.put(p);
    }
    for (const item of demoSavedItems) {
      await db.saved_items.put({
        id: crypto.randomUUID(),
        shop_code: shopCode,
        ...item,
        updated_at: now,
      });
    }
  });

  return demoShop;
}
