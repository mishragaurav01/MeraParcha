import { t } from '../i18n/translations';
import type { Language } from '../types';

interface SplashScreenProps {
  lang: Language;
  onContinue: () => void;
}

export function SplashScreen({ lang, onContinue }: SplashScreenProps) {
  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-gradient-to-br from-light-primary to-light-primary-container text-light-on-primary flex flex-col justify-between p-page-margin">
      <header className="pt-gutter-md flex justify-center">
        <span className="font-label text-label-sm px-gutter-md py-gutter-xs rounded-full bg-light-primary/60 border border-light-on-primary/25 text-light-on-primary inline-flex items-center gap-gutter-xs shadow-sm">
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            verified_user
          </span>
          <span>{t(lang, 'offlineSecure')}</span>
        </span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-lg px-gutter-md">
        <div className="relative flex items-center justify-center">
          <span className="absolute w-36 h-36 rounded-full bg-light-surface-container-lowest/10" aria-hidden="true" />
          <img
            src="/logo.jpg"
            alt="MeraParcha Logo"
            className="relative w-28 h-28 rounded-xl object-cover shadow-lg border border-light-on-primary/20"
          />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg text-light-on-primary">MeraParcha</h1>
          <p className="font-mono text-mono-md text-light-on-primary/90 tracking-wider">VOICE BILLING APP</p>
        </div>

        <p className="font-headline text-headline-md text-light-on-primary max-w-[280px]">
          {lang === 'hi' ? 'बोलकर बिल बनाएं, सेकंडों में प्रिंट निकालें' : 'Speak your bill, print receipts in seconds'}
        </p>
      </main>

      <footer className="pb-gutter-lg flex flex-col items-center gap-gutter-md">
        <button
          type="button"
          onClick={onContinue}
          className="min-h-[52px] w-full px-gutter-xl py-gutter-md rounded-md bg-light-surface-container-lowest text-light-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md hover:bg-light-surface-container-low active:scale-[0.98]"
        >
          <span>{t(lang, 'continueBtn')}</span>
          <span className="material-symbols-outlined" aria-hidden="true">
            arrow_forward
          </span>
        </button>
        <p className="font-label text-label-sm text-light-on-primary/90">{t(lang, 'builtForIndia')}</p>
      </footer>
    </div>
  );
}
