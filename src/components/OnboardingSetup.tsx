import { useEffect, useState } from 'react';
import { db, generateShopCode, hashPin } from '../db/dexie';
import { t } from '../i18n/translations';
import type { Language, Shop } from '../types';
import { restoreShopFromNeon } from '../utils/sync';

interface OnboardingSetupProps {
  lang: Language;
  initialMode?: 'new' | 'restore';
  onToggleLang: () => void;
  onComplete: (shop: Shop) => void;
}

export function OnboardingSetup({ lang, initialMode = 'new', onToggleLang, onComplete }: OnboardingSetupProps) {
  const [mode, setMode] = useState<'new' | 'restore'>(initialMode);
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [pin, setPin] = useState('');
  const [createdShop, setCreatedShop] = useState<Shop | null>(null);
  const [copied, setCopied] = useState(false);

  // Restore state
  const [restoreCode, setRestoreCode] = useState('');
  const [restorePin, setRestorePin] = useState('');
  const [restoreError, setRestoreError] = useState('');
  const [lockedUntil, setLockedUntil] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!lockedUntil) {
      setCooldownSec(0);
      return;
    }
    const update = () => {
      const diff = Math.max(0, Math.ceil((new Date(lockedUntil).getTime() - Date.now()) / 1000));
      setCooldownSec(diff);
      if (diff <= 0) setLockedUntil(null);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || pin.trim().length !== 4) return;
    setLoading(true);
    try {
      const now = new Date().toISOString();
      const newShop: Shop = {
        id: crypto.randomUUID(),
        shop_code: generateShopCode(),
        pin_hash: await hashPin(pin.trim()),
        shop_name: shopName.trim(),
        owner_name: ownerName.trim() || undefined,
        language: lang,
        printer_size: '58mm',
        failed_attempts: 0,
        locked_until: null,
        created_at: now,
        updated_at: now,
      };
      await db.shops.put(newShop);
      // Best-effort background registration to Neon
      fetch('/api/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newShop),
      }).catch(() => {});

      setCreatedShop(newShop);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!createdShop) return;
    try {
      await navigator.clipboard.writeText(createdShop.shop_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
    }
  };

  const handleSaveWhatsApp = () => {
    if (!createdShop) return;
    const msg = encodeURIComponent(
      `MeraParcha Shop Code (${createdShop.shop_name}): *${createdShop.shop_code}*\nनया फ़ोन लेने पर इस कोड और अपने 4-अंकों के पिन से सारे पर्चे वापस आ जाएंगे।`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreCode.trim() || restorePin.trim().length !== 4 || cooldownSec > 0) return;
    setLoading(true);
    setRestoreError('');
    try {
      const pinHash = await hashPin(restorePin.trim());
      const result = await restoreShopFromNeon(restoreCode.trim(), pinHash);
      if (result.ok && result.shop) {
        onComplete(result.shop);
      } else {
        if (result.locked_until) {
          setLockedUntil(result.locked_until);
        }
        setRestoreError(result.error || 'Could not restore shop');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between p-page-margin gap-gutter-lg">
      <header className="flex items-center justify-between pt-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <img src="/logo.jpg" alt="MeraParcha" className="w-11 h-11 rounded-md object-cover shadow-sm" />
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">{t(lang, 'appName')}</h1>
            <p className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'appTagline')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleLang}
          className="min-h-[48px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs"
        >
          <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
            translate
          </span>
          <span>{lang === 'hi' ? 'EN' : 'HI'}</span>
        </button>
      </header>

      <main className="flex-1 flex flex-col gap-gutter-lg">
        {!createdShop && (
          <div className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container border border-light-outline-variant" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'new'}
              onClick={() => setMode('new')}
              className={`min-h-[48px] rounded-sm font-label text-label-md transition-colors duration-state-change ${
                mode === 'new'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant'
              }`}
            >
              {t(lang, 'tabNewShop')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'restore'}
              onClick={() => setMode('restore')}
              className={`min-h-[48px] rounded-sm font-label text-label-md transition-colors duration-state-change ${
                mode === 'restore'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant'
              }`}
            >
              {t(lang, 'tabRestoreShop')}
            </button>
          </div>
        )}

        {createdShop ? (
          <section className="flex flex-col gap-gutter-lg">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                <span className="material-symbols-outlined text-display-lg-mobile" aria-hidden="true">
                  verified
                </span>
              </div>

              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">{t(lang, 'shopReadyTitle')}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                  {createdShop.shop_name} — {t(lang, 'shopReadySub')}
                </p>
              </div>

              <div className="bg-light-surface-container-low border border-dashed border-light-outline-variant rounded-md p-gutter-lg flex flex-col items-center gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'yourShopCode')}</span>
                <span className="font-mono text-display-lg-mobile text-light-primary tracking-wider tabular-nums">
                  {createdShop.shop_code}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleSaveWhatsApp}
                  className="min-h-[52px] w-full px-gutter-xl py-gutter-md rounded-md bg-gradient-to-r from-success to-light-primary-container text-on-success font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    chat
                  </span>
                  <span>{t(lang, 'saveOnWhatsapp')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="min-h-[48px] w-full px-gutter-xl py-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    content_copy
                  </span>
                  <span>{copied ? t(lang, 'copiedShopCode') : t(lang, 'copyShopCode')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onComplete(createdShop)}
                  className="min-h-[52px] w-full px-gutter-xl py-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    mic
                  </span>
                  <span>{t(lang, 'startVoiceBilling')}</span>
                  <span className="material-symbols-outlined" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </article>
          </section>
        ) : mode === 'new' ? (
          <section className="flex flex-col gap-gutter-lg">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">{t(lang, 'setupHeading')}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">{t(lang, 'setupSub')}</p>
              </div>

              <form onSubmit={handleCreateShop} className="flex flex-col gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">{t(lang, 'shopNameLabel')}</span>
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder={t(lang, 'shopNamePlaceholder')}
                    required
                    className="min-h-[48px] px-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-lg focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">{t(lang, 'ownerNameLabel')}</span>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder={t(lang, 'ownerNamePlaceholder')}
                    className="min-h-[48px] px-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-lg focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">{t(lang, 'pinLabel')}</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="[0-9]{4}"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    required
                    className="min-h-[48px] px-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-mono text-mono-md tracking-widest focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                  />
                  <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'pinHelp')}</span>
                </label>

                <button
                  type="submit"
                  disabled={loading || !shopName.trim() || pin.length !== 4}
                  className="min-h-[52px] mt-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md active:scale-[0.98] disabled:opacity-50"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    storefront
                  </span>
                  <span>{t(lang, 'createCodeBtn')}</span>
                </button>
              </form>
            </article>
          </section>
        ) : (
          <section className="flex flex-col gap-gutter-lg">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">{t(lang, 'restoreHeading')}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">{t(lang, 'restoreSub')}</p>
              </div>

              <form onSubmit={handleRestore} className="flex flex-col gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">{t(lang, 'shopCodeLabel')}</span>
                  <input
                    type="text"
                    value={restoreCode}
                    onChange={(e) => setRestoreCode(e.target.value.toUpperCase())}
                    placeholder="MP-4829"
                    required
                    className="min-h-[48px] px-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-mono text-mono-md uppercase focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">{t(lang, 'fourDigitPin')}</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={restorePin}
                    onChange={(e) => setRestorePin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    required
                    className="min-h-[48px] px-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-mono text-mono-md tracking-widest focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                  />
                </label>

                {restoreError && (
                  <div className="p-gutter-sm rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm">
                    {restoreError}
                    {cooldownSec > 0 ? ` (${cooldownSec}s)` : ''}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || cooldownSec > 0 || !restoreCode.trim() || restorePin.length !== 4}
                  className="min-h-[52px] mt-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md disabled:opacity-50"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    cloud_download
                  </span>
                  <span>{cooldownSec > 0 ? `${t(lang, 'restoreBtn')} (${cooldownSec}s)` : t(lang, 'restoreBtn')}</span>
                </button>
              </form>
            </article>
          </section>
        )}
      </main>

      <footer className="text-center pb-gutter-sm">
        <p className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'trustFooter')}</p>
      </footer>
    </div>
  );
}
