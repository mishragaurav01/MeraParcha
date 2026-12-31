import { t } from '../i18n/translations';
import type { Language, Shop } from '../types';

interface MicHomeProps {
  shop: Shop;
  lang: Language;
  isOnline: boolean;
  onToggleLang: () => void;
  onStartVoice: () => void;
  onWriteManual: () => void;
}

export function MicHome({ shop, lang, isOnline, onToggleLang, onStartVoice, onWriteManual }: MicHomeProps) {
  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between relative pb-20">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <img src="/logo.jpg" alt="MeraParcha" className="w-10 h-10 rounded-md object-cover shrink-0 shadow-sm" />
          <div className="min-w-0">
            <h1 className="font-title text-title-md text-light-on-surface truncate">{shop.shop_name}</h1>
            <span
              className={`font-label text-label-sm px-gutter-xs rounded-full ${
                isOnline
                  ? 'text-on-success-container bg-success-container'
                  : 'text-on-warning-container bg-warning-container'
              }`}
            >
              {t(lang, 'offlineReady')}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleLang}
          className="min-h-[48px] px-gutter-md rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs shrink-0"
        >
          <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
            translate
          </span>
          <span>{lang === 'hi' ? 'EN' : 'HI'}</span>
        </button>
      </header>

      <main className="flex-1 px-page-margin flex flex-col items-center justify-center text-center gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-display text-display-lg-mobile text-light-on-surface">{t(lang, 'tapMicSpeak')}</h2>
          <p className="font-body text-body-md text-light-on-surface-variant">{t(lang, 'billBuildsAuto')}</p>
        </div>

        <button
          type="button"
          onClick={onStartVoice}
          aria-label={t(lang, 'tapMicSpeak')}
          className="p-gutter-md rounded-full bg-light-surface-container-low border border-light-outline-variant inline-flex items-center justify-center active:scale-95 transition-transform duration-state-change shadow-sm"
        >
          <span className="p-gutter-md rounded-full bg-light-surface-variant inline-flex items-center justify-center">
            <span className="w-32 h-32 rounded-full bg-gradient-to-br from-light-primary to-light-primary-container text-light-on-primary flex items-center justify-center shadow-md">
              <span
                className="material-symbols-outlined text-display-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                mic
              </span>
            </span>
          </span>
        </button>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-lg py-gutter-md max-w-[320px] shadow-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant block">{t(lang, 'trySaying')}</span>
          <p className="font-title text-title-md text-light-primary mt-gutter-xs">{t(lang, 'micExample')}</p>
        </div>

        <button
          type="button"
          onClick={onWriteManual}
          className="min-h-[48px] px-gutter-lg rounded-full text-light-on-surface-variant font-label text-label-md inline-flex items-center gap-gutter-xs hover:bg-light-surface-container-low"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            edit_note
          </span>
          <span>{t(lang, 'writeManually')}</span>
        </button>
      </main>
    </div>
  );
}
