import { useRef, useState } from 'react';
import { db, hashPin } from '../db/dexie';
import { t } from '../i18n/translations';
import type { Language, PrinterSize, Shop } from '../types';
import { exportShopBackup, importShopBackup } from '../utils/backup';
import { connectBLEPrinter } from '../utils/printer';
import { syncPendingToNeon } from '../utils/sync';

interface SettingsScreenProps {
  shop: Shop;
  lang: Language;
  pendingCount: number;
  isOnline: boolean;
  onUpdateShop: (updated: Shop) => void;
}

export function SettingsScreen({ shop, lang, pendingCount, isOnline, onUpdateShop }: SettingsScreenProps) {
  const [shopName, setShopName] = useState(shop.shop_name);
  const [ownerName, setOwnerName] = useState(shop.owner_name || '');
  const [upiId, setUpiId] = useState(shop.upi_id || '');
  const [newPin, setNewPin] = useState('');
  const [pinSaved, setPinSaved] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [printerMsg, setPrinterMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveShopField = async (patch: Partial<Shop>) => {
    const updated: Shop = { ...shop, ...patch, updated_at: new Date().toISOString() };
    await db.shops.put(updated);
    onUpdateShop(updated);
  };

  const handleSetLang = (nextLang: Language) => {
    saveShopField({ language: nextLang });
  };

  const handleSetPrinterSize = (size: PrinterSize) => {
    saveShopField({ printer_size: size });
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4) return;
    const pin_hash = await hashPin(newPin);
    await saveShopField({ pin_hash });
    setNewPin('');
    setPinSaved(true);
    setTimeout(() => setPinSaved(false), 2000);
  };

  const handleSync = async () => {
    setSyncMsg(lang === 'hi' ? 'सिंक हो रहा है...' : 'Syncing...');
    const res = await syncPendingToNeon(shop.shop_code);
    if (res.ok) {
      setSyncMsg(lang === 'hi' ? 'सिंक पूरा ✓' : 'Synced ✓');
    } else {
      setSyncMsg(res.error === 'offline' ? (lang === 'hi' ? 'इंटरनेट नहीं है' : 'Offline') : res.error || 'Sync failed');
    }
  };

  const handleConnectPrinter = async () => {
    const res = await connectBLEPrinter();
    if (res.ok) {
      setPrinterMsg(`${res.deviceName} ✓`);
    } else {
      setPrinterMsg(res.error || 'Print via Android Print');
    }
  };

  const handleExport = async () => {
    const payload = await exportShopBackup(shop.shop_code);
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meraparcha-backup-${shop.shop_code}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg(lang === 'hi' ? 'सेव हो गया ✓' : 'Saved ✓');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importShopBackup(text);
    if (res.ok) {
      const restored = await db.shops.toCollection().first();
      if (restored) onUpdateShop(restored);
      setBackupMsg(lang === 'hi' ? `वापस आ गया (${res.count}) ✓` : `Restored (${res.count}) ✓`);
    } else {
      setBackupMsg(res.error || 'Invalid file');
    }
  };

  const handleWhatsAppCode = () => {
    const msg = encodeURIComponent(`MeraParcha Shop Code (${shop.shop_name}): *${shop.shop_code}*`);
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col relative pb-24">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between sticky top-0 z-20">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">{t(lang, 'settingsTitle')}</h1>
          <p className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'settingsSub')}</p>
        </div>
      </header>

      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        {/* Language Toggle Card */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-md">
          <h2 className="font-title text-title-md text-light-on-surface">{t(lang, 'languageLabel')}</h2>
          <div className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant">
            <button
              type="button"
              onClick={() => handleSetLang('hi')}
              className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-md ${
                lang === 'hi' ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant'
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => handleSetLang('en')}
              className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-md ${
                lang === 'en' ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant'
              }`}
            >
              English
            </button>
          </div>
        </section>

        {/* Offline & Neon Cloud Sync Status */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                pendingCount === 0 && isOnline
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {pendingCount === 0 && isOnline ? 'cloud_done' : 'cloud_off'}
              </span>
            </span>
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">
                {pendingCount === 0 && isOnline ? t(lang, 'onlineSynced') : t(lang, 'offlineMode')}
              </h2>
              <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {pendingCount === 0 ? t(lang, 'allSynced') : `${pendingCount} ${t(lang, 'pendingSync')}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSync}
            className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-md shrink-0"
          >
            {syncMsg || t(lang, 'syncNow')}
          </button>
        </section>

        {/* Shop Profile & Shop Code */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">{t(lang, 'shopProfile')}</h2>
            <span className="font-mono text-mono-md text-light-primary px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container">
              {shop.shop_code}
            </span>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'shopName')}</span>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              onBlur={() => shopName.trim() && saveShopField({ shop_name: shopName.trim() })}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'ownerName')}</span>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              onBlur={() => saveShopField({ owner_name: ownerName.trim() || undefined })}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">UPI ID</span>
            <input
              type="text"
              value={upiId}
              placeholder="shop@upi"
              onChange={(e) => setUpiId(e.target.value)}
              onBlur={() => saveShopField({ upi_id: upiId.trim() || undefined })}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-mono text-mono-md"
            />
          </label>

          <button
            type="button"
            onClick={handleWhatsAppCode}
            className="min-h-[48px] w-full mt-gutter-xs rounded-md bg-gradient-to-r from-success to-light-primary-container text-on-success font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm active:scale-[0.98]"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              chat
            </span>
            <span>{t(lang, 'saveOnWhatsapp')}</span>
          </button>

          {/* Change 4-Digit PIN */}
          <form onSubmit={handleChangePin} className="pt-gutter-sm mt-gutter-xs border-t border-dashed border-light-outline-variant flex items-end gap-gutter-sm">
            <label className="flex-1 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'changePin')}</span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={t(lang, 'newPinPlaceholder')}
                className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-mono text-mono-md tracking-widest"
              />
            </label>
            <button
              type="submit"
              disabled={newPin.length !== 4}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50 shrink-0"
            >
              {pinSaved ? '✓' : t(lang, 'updatePin')}
            </button>
          </form>
        </section>

        {/* Thermal Printer Settings (58mm / 80mm + Bluetooth) */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">{t(lang, 'printerSettings')}</h2>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-primary">
              58mm / 80mm
            </span>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">{t(lang, 'printerSize')}</span>
            <div className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant">
              <button
                type="button"
                onClick={() => handleSetPrinterSize('58mm')}
                className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-md ${
                  (shop.printer_size || '58mm') === '58mm'
                    ? 'bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                58mm
              </button>
              <button
                type="button"
                onClick={() => handleSetPrinterSize('80mm')}
                className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-md ${
                  shop.printer_size === '80mm'
                    ? 'bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                80mm
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConnectPrinter}
            className="min-h-[48px] w-full px-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm active:scale-[0.98]"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              bluetooth
            </span>
            <span>{printerMsg || t(lang, 'connectBluetooth')}</span>
          </button>
        </section>

        {/* Backup & Restore */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">{t(lang, 'jsonBackup')}</h2>
            {backupMsg && <span className="font-label text-label-sm text-success">{backupMsg}</span>}
          </div>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>{t(lang, 'exportBackup')}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                upload
              </span>
              <span>{t(lang, 'restoreBackup')}</span>
            </button>
            <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportFile} hidden />
          </div>
        </section>
      </main>
    </div>
  );
}
