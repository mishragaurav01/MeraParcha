export type Language = 'hi' | 'en';
export type PaymentStatus = 'paid_cash' | 'paid_upi' | 'unpaid';
export type SyncStatus = 'pending' | 'synced';
export type PrinterSize = '58mm' | '80mm';

export interface ParchiItem {
  id: string;
  name: string;
  qty: string; // e.g. "1 किलो", "250g", "2", "1"
  rate: number; // whole ₹ integer
  total: number; // whole ₹ integer
}

export interface Shop {
  id: string;
  shop_code: string;
  pin_hash: string;
  shop_name: string;
  owner_name?: string;
  upi_id?: string;
  language: Language;
  printer_size: PrinterSize;
  failed_attempts: number;
  locked_until?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Parchi {
  id: string;
  shop_code: string;
  bill_number: number;
  bill_date: string; // YYYY-MM-DD
  customer_name?: string;
  customer_phone?: string;
  items: ParchiItem[];
  total_amount: number; // int ₹
  payment_status: PaymentStatus;
  is_held?: boolean;
  is_deleted: boolean;
  sync_status: SyncStatus;
  created_at: string;
  updated_at: string;
  server_updated_at?: string;
}

export interface SavedItem {
  id: string;
  shop_code: string;
  name: string;
  default_qty: string; // e.g. "1kg", "250g", "1"
  last_rate: number; // int ₹
  usage_count: number;
  updated_at: string;
}

export interface BackupPayload {
  version: number;
  exported_at: string;
  shop: Shop;
  parchis: Parchi[];
  saved_items: SavedItem[];
}
