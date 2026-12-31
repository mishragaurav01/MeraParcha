import { useState } from 'react';
import { t } from '../i18n/translations';
import type { Language } from '../types';

interface WelcomeIntroProps {
  lang: Language;
  onToggleLang: () => void;
  onStartNew: () => void;
  onRestore: () => void;
  onTryDemo: () => void;
}

export function WelcomeIntro({ lang, onToggleLang, onStartNew, onRestore, onTryDemo }: WelcomeIntroProps) {
  const [slide, setSlide] = useState<0 | 1 | 2>(0);
  const isHi = lang === 'hi';

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between p-page-margin gap-gutter-md">
      {/* Top Brand & Language Header */}
      <header className="flex items-center justify-between pt-gutter-xs">
        <div className="flex items-center gap-gutter-sm">
          <img src="/logo.jpg" alt="MeraParcha" className="w-10 h-10 rounded-md object-cover shadow-sm" />
          <div>
            <span className="font-headline text-title-md text-light-on-surface block">{t(lang, 'appName')}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'appTagline')}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleLang}
          className="min-h-[44px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs"
        >
          <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
            translate
          </span>
          <span>{isHi ? 'EN' : 'HI'}</span>
        </button>
      </header>

      {/* Interactive 3-Slide Product Tour */}
      <main className="flex-1 flex flex-col justify-center gap-gutter-md">
        {slide === 0 && (
          <section className="flex flex-col gap-gutter-md">
            {/* Visual Mock: Voice -> Instant Parchi */}
            <div className="bg-gradient-to-br from-light-primary to-light-primary-container rounded-xl p-gutter-lg text-light-on-primary shadow-md flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-10 h-10 rounded-full bg-voice text-on-voice flex items-center justify-center shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    mic
                  </span>
                </span>
                <div className="bg-light-surface-container-lowest/15 backdrop-blur-sm rounded-md px-gutter-md py-gutter-xs text-label-md font-label">
                  {isHi ? '“चीनी 1 किलो 68, चायपत्ती 250g 80”' : '“Sugar 1kg 68, Tea 250g 80”'}
                </div>
              </div>

              <div className="bg-light-surface-container-lowest text-light-on-surface rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-xs">
                <div className="flex justify-between font-body text-body-md">
                  <span>{isHi ? 'चीनी (1kg)' : 'Sugar (1kg)'}</span>
                  <span className="font-title tabular-nums">₹68</span>
                </div>
                <div className="flex justify-between font-body text-body-md">
                  <span>{isHi ? 'चायपत्ती (250g)' : 'Tea (250g)'}</span>
                  <span className="font-title tabular-nums">₹80</span>
                </div>
                <div className="border-t border-dashed border-light-outline-variant pt-gutter-xs mt-gutter-xs flex justify-between font-headline text-title-md text-light-primary">
                  <span>{isHi ? 'कुल रकम' : 'Total'}</span>
                  <span className="tabular-nums">₹148</span>
                </div>
              </div>
            </div>

            <div className="text-center px-gutter-sm">
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-voice-container text-on-voice-container">
                {isHi ? 'स्टेप 1 • 5 सेकंड में बिल' : 'Step 1 • 5-Second Billing'}
              </span>
              <h1 className="font-display text-headline-lg text-light-on-surface mt-gutter-sm">
                {isHi ? 'बोलकर पर्चा बनाएं, बिना टाइप किए' : 'Speak items naturally, no typing needed'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                {isHi
                  ? 'कोई बारकोड या 500 आइटम सेटअप नहीं। बस सामान, वज़न और दाम बोलें—बिल अपने आप तैयार।'
                  : 'No barcodes or 500-item catalog setup. Just speak item, weight, and price.'}
              </p>
            </div>
          </section>
        )}

        {slide === 1 && (
          <section className="flex flex-col gap-gutter-md">
            {/* Visual Mock: 58mm Print + WhatsApp + Hold */}
            <div className="bg-gradient-to-br from-light-primary to-light-primary-container rounded-xl p-gutter-lg text-light-on-primary shadow-md flex flex-col gap-gutter-sm">
              <div className="bg-light-surface-container-lowest text-light-on-surface rounded-md p-gutter-md shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      print
                    </span>
                  </span>
                  <div>
                    <div className="font-title text-title-md">{isHi ? '58mm / 80mm प्रिंट' : '58mm / 80mm Print'}</div>
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      {isHi ? 'दुकान पर तुरंत कागज़ की पर्ची' : 'Instant paper slip for walk-ins'}
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-success" aria-hidden="true">
                  check_circle
                </span>
              </div>

              <div className="bg-light-surface-container-lowest text-light-on-surface rounded-md p-gutter-md shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      chat
                    </span>
                  </span>
                  <div>
                    <div className="font-title text-title-md">{isHi ? '1-टैप WhatsApp + UPI' : '1-Tap WhatsApp + UPI'}</div>
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      {isHi ? 'पक्के ग्राहकों को सीधा बिल और UPI' : 'Send itemized bill + UPI ID'}
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-success" aria-hidden="true">
                  check_circle
                </span>
              </div>
            </div>

            <div className="text-center px-gutter-sm">
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container">
                {isHi ? 'स्टेप 2 • प्रिंट और शेयर' : 'Step 2 • Print & Share'}
              </span>
              <h1 className="font-display text-headline-lg text-light-on-surface mt-gutter-sm">
                {isHi ? 'प्रिंट निकालें या WhatsApp पर भेजें' : 'Hand a printed slip or send on WhatsApp'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                {isHi
                  ? 'भीड़ में एक ग्राहक का बिल होल्ड करके दूसरे ग्राहक को निपटाएं।'
                  : 'Hold one customer’s bill during rush hour while serving the next.'}
              </p>
            </div>
          </section>
        )}

        {slide === 2 && (
          <section className="flex flex-col gap-gutter-md">
            {/* Visual Mock: Offline + Today's Summary + Shop Code */}
            <div className="bg-gradient-to-br from-light-primary to-light-primary-container rounded-xl p-gutter-lg text-light-on-primary shadow-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-primary-container">
                  {isHi ? 'आज का हिसाब' : "Today's Summary"}
                </span>
                <span className="font-mono text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest/15">
                  MP-4829
                </span>
              </div>
              <div className="font-display text-display-lg-mobile tabular-nums">₹4,820</div>
              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
                <div className="bg-success-container text-on-success-container rounded-sm p-gutter-sm">
                  <div className="font-label text-label-sm">{isHi ? 'नकद / UPI' : 'Cash / UPI'}</div>
                  <div className="font-title text-title-md tabular-nums">₹4,150</div>
                </div>
                <div className="bg-warning-container text-on-warning-container rounded-sm p-gutter-sm">
                  <div className="font-label text-label-sm">{isHi ? 'बाकी (उधार)' : 'Unpaid'}</div>
                  <div className="font-title text-title-md tabular-nums">₹670</div>
                </div>
              </div>
            </div>

            <div className="text-center px-gutter-sm">
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container">
                {isHi ? 'स्टेप 3 • 100% सुरक्षित' : 'Step 3 • 100% Reliable'}
              </span>
              <h1 className="font-display text-headline-lg text-light-on-surface mt-gutter-sm">
                {isHi ? 'बिना इंटरनेट चले, नया फ़ोन लेने पर भी सुरक्षित' : 'Works offline, safe even if you switch phones'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
                {isHi
                  ? 'सिर्फ़ दुकान का नाम और 4-अंकों का पिन—कोई लॉगिन या OTP नहीं।'
                  : 'Just Shop Name & 4-digit PIN—no login, email, or OTP needed.'}
              </p>
            </div>
          </section>
        )}

        {/* Slide Indicator Dots + Next/Prev */}
        <div className="flex items-center justify-center gap-gutter-sm pt-gutter-xs">
          {([0, 1, 2] as const).map((idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlide(idx)}
              className={`h-2.5 rounded-full transition-all ${
                slide === idx ? 'w-8 bg-light-primary' : 'w-2.5 bg-light-outline-variant'
              }`}
            />
          ))}
        </div>
      </main>

      {/* Bottom Action Hierarchy */}
      <footer className="flex flex-col gap-gutter-xs pb-gutter-xs">
        {slide < 2 ? (
          <button
            type="button"
            onClick={() => setSlide((s) => (s + 1) as 0 | 1 | 2)}
            className="min-h-[52px] w-full px-gutter-xl py-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md active:scale-[0.98]"
          >
            <span>{isHi ? 'आगे जानें' : 'Next'}</span>
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartNew}
            className="min-h-[52px] w-full px-gutter-xl py-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md active:scale-[0.98]"
          >
            <span>{t(lang, 'startShopBtn')}</span>
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        )}

        <div className="grid grid-cols-2 gap-gutter-xs">
          <button
            type="button"
            onClick={onTryDemo}
            className="min-h-[48px] px-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              play_circle
            </span>
            <span>{isHi ? 'डेमो दुकान देखें' : 'Try Demo Shop'}</span>
          </button>

          <button
            type="button"
            onClick={onRestore}
            className="min-h-[48px] px-gutter-sm rounded-md text-light-on-surface-variant font-label text-label-sm inline-flex items-center justify-center hover:bg-light-surface-container-low"
          >
            <span>{isHi ? 'पुरानी दुकान वापस लाएं' : 'Restore Shop'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
