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
  onResetShop: () => void;
}

export function SettingsScreen({
  shop,
  lang,
  pendingCount,
  isOnline,
  onUpdateShop,
  onResetShop,
}: SettingsScreenProps) {
  const isHi = lang === 'hi';
  const [shopName, setShopName] = useState(shop.shop_name);
  const [ownerName, setOwnerName] = useState(shop.owner_name || '');
  const [upiId, setUpiId] = useState(shop.upi_id || '');
  const [profileSaved, setProfileSaved] = useState(false);

  const [showPinForm, setShowPinForm] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinSaved, setPinSaved] = useState(false);

  const [copiedCode, setCopiedCode] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [printerMsg, setPrinterMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [confirmSwitch, setConfirmSwitch] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveShopField = async (patch: Partial<Shop>) => {
    const updated: Shop = { ...shop, ...patch, updated_at: new Date().toISOString() };
    await db.shops.put(updated);
    onUpdateShop(updated);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) return;
    await saveShopField({
      shop_name: shopName.trim(),
      owner_name: ownerName.trim() || undefined,
      upi_id: upiId.trim() || undefined,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(shop.shop_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(true);
    }
  };

  const handleWhatsAppCode = () => {
    const msg = encodeURIComponent(
      `MeraParcha Shop Code (${shop.shop_name}): *${shop.shop_code}*\nनया फ़ोन लेने पर इस कोड और अपने 4-अंकों के पिन से सारे पर्चे वापस आ जाएंगे।`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4) return;
    const pin_hash = await hashPin(newPin);
    await saveShopField({ pin_hash });
    setNewPin('');
    setPinSaved(true);
    setTimeout(() => {
      setPinSaved(false);
      setShowPinForm(false);
    }, 1500);
  };

  const handleSync = async () => {
    setSyncMsg(isHi ? 'सिंक हो रहा है...' : 'Syncing...');
    const res = await syncPendingToNeon(shop.shop_code);
    if (res.ok) {
      setSyncMsg(isHi ? 'सिंक पूरा ✓' : 'Synced ✓');
    } else {
      setSyncMsg(res.error === 'offline' ? (isHi ? 'इंटरनेट नहीं है' : 'Offline') : res.error || 'Sync failed');
    }
  };

  const handleConnectPrinter = async () => {
    const res = await connectBLEPrinter();
    if (res.ok) {
      setPrinterMsg(`${res.deviceName} ✓`);
    } else {
      setPrinterMsg(res.error || 'Use Android Print');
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
    setBackupMsg(isHi ? 'सेव हो गया ✓' : 'Saved ✓');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importShopBackup(text);
    if (res.ok) {
      const restored = await db.shops.toCollection().first();
      if (restored) onUpdateShop(restored);
      setBackupMsg(isHi ? `वापस आ गया (${res.count}) ✓` : `Restored (${res.count}) ✓`);
    } else {
      setBackupMsg(res.error || 'Invalid file');
    }
  };

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col relative pb-24">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between sticky top-0 z-20">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">{t(lang, 'settingsTitle')}</h1>
          <p className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'settingsSub')}</p>
        </div>
        <div className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant">
          <button
            type="button"
            onClick={() => saveShopField({ language: 'hi' })}
            className={`min-h-[36px] px-gutter-sm rounded-full font-label text-label-sm ${
              lang === 'hi' ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant'
            }`}
          >
            हिन्दी
          </button>
          <button
            type="button"
            onClick={() => saveShopField({ language: 'en' })}
            className={`min-h-[36px] px-gutter-sm rounded-full font-label text-label-sm ${
              lang === 'en' ? 'bg-light-primary text-light-on-primary' : 'text-light-on-surface-variant'
            }`}
          >
            EN
          </button>
        </div>
      </header>

      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        {/* Hero Shop Identity & Recovery Code Card */}
        <article className="bg-gradient-to-br from-light-primary to-light-primary-container text-light-on-primary rounded-lg p-gutter-lg shadow-md flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="min-w-0">
              <span className="font-label text-label-sm text-light-on-primary-container block">
                {isHi ? 'आपकी दुकान' : 'Your Shop'}
              </span>
              <h2 className="font-headline text-headline-md text-light-on-primary truncate">{shop.shop_name}</h2>
              {shop.owner_name && (
                <p className="font-body text-body-md text-light-on-primary/85">{shop.owner_name}</p>
              )}
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest/15 border border-light-on-primary/25 font-mono text-mono-md text-light-on-primary inline-flex items-center gap-gutter-xs shrink-0"
            >
              <span>{copiedCode ? '✓' : shop.shop_code}</span>
              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                content_copy
              </span>
            </button>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleWhatsAppCode}
              className="flex-1 min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-lowest text-light-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs shadow-sm active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">
                chat
              </span>
              <span>{t(lang, 'saveOnWhatsapp')}</span>
            </button>
          </div>
        </article>

        {/* Cloud Sync Status Card */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm shadow-sm">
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
            className="min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-md shrink-0"
          >
            {syncMsg || t(lang, 'syncNow')}
          </button>
        </section>

        {/* Shop Profile & UPI Form */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm shadow-sm"
        >
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
              storefront
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">{t(lang, 'shopProfile')}</h2>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'shopName')}</span>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              required
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'ownerName')}</span>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {isHi ? 'UPI ID (रसीद पर QR कोड के लिए)' : 'UPI ID (for Receipt Payment QR)'}
            </span>
            <input
              type="text"
              value={upiId}
              placeholder="shop@upi"
              onChange={(e) => setUpiId(e.target.value)}
              className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <button
            type="submit"
            className="min-h-[48px] mt-gutter-xs rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs shadow-sm active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              save
            </span>
            <span>{profileSaved ? (isHi ? 'जानकारी सेव हो गई ✓' : 'Profile Saved ✓') : isHi ? 'बदलाव सेव करें' : 'Save Changes'}</span>
          </button>
        </form>

        {/* Thermal Printer Settings (58mm / 80mm + Bluetooth) */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                print
              </span>
              <h2 className="font-title text-title-md text-light-on-surface">{t(lang, 'printerSettings')}</h2>
            </div>
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container text-light-primary">
              {shop.printer_size || '58mm'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">{t(lang, 'printerSize')}</span>
            <div className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant">
              {(['58mm', '80mm'] as PrinterSize[]).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => saveShopField({ printer_size: size })}
                  className={`min-h-[40px] px-gutter-md rounded-full font-label text-label-md ${
                    (shop.printer_size || '58mm') === size
                      ? 'bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleConnectPrinter}
            className="min-h-[48px] w-full px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              bluetooth
            </span>
            <span>{printerMsg || t(lang, 'connectBluetooth')}</span>
          </button>
        </section>

        {/* Security, Backup & Help */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                shield
              </span>
              <h2 className="font-title text-title-md text-light-on-surface">
                {isHi ? 'सुरक्षा और बैकअप' : 'Security & Backup'}
              </h2>
            </div>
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

          <button
            type="button"
            onClick={() => setShowPinForm((s) => !s)}
            className="min-h-[44px] w-full px-gutter-sm rounded-md text-light-on-surface font-label text-label-md flex items-center justify-between hover:bg-light-surface-container-low"
          >
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                lock_reset
              </span>
              <span>{t(lang, 'changePin')}</span>
            </span>
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
              {showPinForm ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {showPinForm && (
            <form onSubmit={handleChangePin} className="flex items-center gap-gutter-sm pt-gutter-xs">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={t(lang, 'newPinPlaceholder')}
                className="flex-1 min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low border border-light-outline text-light-on-surface font-mono text-mono-md tracking-widest"
              />
              <button
                type="submit"
                disabled={newPin.length !== 4}
                className="min-h-[48px] px-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50 shrink-0"
              >
                {pinSaved ? '✓' : t(lang, 'updatePin')}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => setShowHelp((s) => !s)}
            className="min-h-[44px] w-full px-gutter-sm rounded-md text-light-on-surface font-label text-label-md flex items-center justify-between hover:bg-light-surface-container-low"
          >
            <span className="inline-flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                help_outline
              </span>
              <span>{isHi ? 'बोलकर बिल कैसे बनाएं? (उदाहरण)' : 'Voice Billing Tips & Examples'}</span>
            </span>
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
              {showHelp ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {showHelp && (
            <div className="p-gutter-sm rounded-sm bg-light-surface-container-low font-body text-body-md text-light-on-surface-variant flex flex-col gap-gutter-xs">
              <div>• {isHi ? '“चीनी 1 किलो 68” → Cheeni (1kg) ₹68' : '“Sugar 1kg 68” → Sugar (1kg) ₹68'}</div>
              <div>• {isHi ? '“बादाम आधा किलो 500” → Badam (500g) ₹500' : '“Badam adha kilo 500” → Badam (500g) ₹500'}</div>
              <div>• {isHi ? '“चायपत्ती 250 ग्राम 80” → Chaipatti (250g) ₹80' : '“Tea 250g 80” → Tea (250g) ₹80'}</div>
              <div>• {isHi ? 'गलत नाम बदलने के लिए पंक्ति पर टैप करें।' : 'Tap any row on the bill to edit its name, qty, or price.'}</div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setConfirmSwitch(true)}
            className="min-h-[44px] w-full px-gutter-sm rounded-md text-light-error font-label text-label-md flex items-center gap-gutter-xs hover:bg-light-error-container/40"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              swap_horiz
            </span>
            <span>{isHi ? 'दूसरी दुकान खोलें / रीसेट करें' : 'Switch or Reset Shop'}</span>
          </button>
        </section>

        <footer className="text-center py-gutter-xs">
          <p className="font-label text-label-sm text-light-on-surface-variant">
            MeraParcha v1.0 • Offline-First PWA
          </p>
        </footer>
      </main>

      {/* Switch / Reset Shop Confirmation */}
      {confirmSwitch && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-inverse-surface/60 flex items-center justify-center p-page-margin"
        >
          <div className="w-full max-w-[340px] bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {isHi ? 'दूसरी दुकान खोलें?' : 'Switch Shop?'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {isHi
                ? `अपना शॉप कोड (${shop.shop_code}) संभालकर रखें ताकि बाद में वापस ला सकें।`
                : `Keep your Shop Code (${shop.shop_code}) saved so you can restore this shop anytime.`}
            </p>
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                onClick={() => setConfirmSwitch(false)}
                className="min-h-[48px] rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                {t(lang, 'keepBtn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSwitch(false);
                  onResetShop();
                }}
                className="min-h-[48px] rounded-md bg-light-error text-light-on-error font-label text-label-lg"
              >
                {isHi ? 'आगे बढ़ें' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
