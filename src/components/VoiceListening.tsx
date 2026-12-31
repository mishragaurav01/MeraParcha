import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/translations';
import type { Language, ParchiItem, SavedItem, Shop } from '../types';
import { parseHindiVoiceTranscript } from '../utils/voiceParser';

interface VoiceListeningProps {
  shop: Shop;
  lang: Language;
  billNumber: number;
  savedItems: SavedItem[];
  existingItems: ParchiItem[];
  onCancel: () => void;
  onFinish: (parsedItems: ParchiItem[]) => void;
}

export function VoiceListening({
  shop,
  lang,
  billNumber,
  savedItems,
  existingItems,
  onCancel,
  onFinish,
}: VoiceListeningProps) {
  const [transcript, setTranscript] = useState('');
  const [parsedItems, setParsedItems] = useState<ParchiItem[]>([]);
  // Default voice recognition to hi-IN even when UI is English, with 1-tap toggle to en-IN
  const [micLang, setMicLang] = useState<'hi-IN' | 'en-IN'>('hi-IN');
  const [micStatus, setMicStatus] = useState<'starting' | 'listening' | 'stopped' | 'error'>('starting');
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const savedItemsRef = useRef<SavedItem[]>(savedItems);
  savedItemsRef.current = savedItems;

  const updateTranscript = (text: string) => {
    setTranscript(text);
    setParsedItems(
      parseHindiVoiceTranscript(text, savedItemsRef.current, {
        transliterateToHinglish: lang === 'en',
      })
    );
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setMicStatus('error');
      setMicError(
        lang === 'hi'
          ? 'माइक के लिए localhost या HTTPS ज़रूरी है (HTTP IP पर ब्राउज़र माइक ब्लॉक करता है)।'
          : 'Microphone requires localhost or HTTPS (blocked on insecure HTTP IP).'
      );
      return;
    }

    const win = window as any;
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicStatus('error');
      setMicError(
        lang === 'hi'
          ? 'यह ब्राउज़र वॉइस सपोर्ट नहीं करता — कृपया Google Chrome इस्तेमाल करें या नीचे टाइप करें।'
          : 'Web Speech API is not supported in this browser. Use Google Chrome or type below.'
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = micLang;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setMicStatus('listening');
      setMicError(null);
    };

    recognition.onresult = (event: any) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript + ' ';
      }
      updateTranscript(full.trim());
    };

    recognition.onerror = (event: any) => {
      setMicStatus('error');
      if (event.error === 'network' || event.error === 'service-not-allowed') {
        setMicError(t(lang, 'offlineMicMsg'));
      } else if (event.error === 'not-allowed') {
        setMicError(
          lang === 'hi'
            ? 'माइक की अनुमति बंद है — ब्राउज़र के लॉक आइकन से Mic Allow करें।'
            : 'Microphone permission denied. Allow mic in browser site settings.'
        );
      } else if (event.error === 'audio-capture') {
        setMicError(
          lang === 'hi' ? 'कोई माइक्रोफ़ोन नहीं मिला।' : 'No microphone detected on this device.'
        );
      } else if (event.error === 'no-speech') {
        setMicError(
          lang === 'hi' ? 'कोई आवाज़ सुनाई नहीं दी — ज़ोर से बोलें या नीचे लिखें।' : 'No speech detected — speak louder or type below.'
        );
      } else {
        setMicError(`Mic error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setMicStatus((prev) => (prev === 'error' ? 'error' : 'stopped'));
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      setMicStatus('error');
      setMicError(t(lang, 'offlineMicMsg'));
    }

    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore cleanup error
      }
    };
  }, [lang, micLang]);

  const handleStopAndFinish = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    onFinish(parsedItems);
  };

  const combinedItems = [...existingItems, ...parsedItems];
  const liveTotal = combinedItems.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
        <div>
          <h1 className="font-title text-title-md text-light-on-surface">{shop.shop_name}</h1>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {t(lang, 'parchiLabel')} #{billNumber} • {micStatus === 'listening' ? t(lang, 'live') : micStatus}
          </span>
        </div>
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setMicLang((m) => (m === 'hi-IN' ? 'en-IN' : 'hi-IN'))}
            className="min-h-[36px] px-gutter-sm rounded-full bg-light-surface-container border border-light-outline-variant text-light-primary font-label text-label-sm inline-flex items-center gap-gutter-xs"
          >
            <span>{micLang === 'hi-IN' ? '🎤 हिन्दी' : '🎤 EN-IN'}</span>
          </button>
          <span
            className={`min-h-[36px] px-gutter-md rounded-full font-label text-label-sm inline-flex items-center ${
              micStatus === 'listening' ? 'bg-voice text-on-voice' : 'bg-light-surface-container text-light-on-surface-variant'
            }`}
          >
            {micStatus === 'listening' ? t(lang, 'live') : micStatus}
          </span>
        </div>
      </header>

      <main className="flex-1 px-page-margin py-gutter-lg flex flex-col gap-gutter-md">
        <section className="bg-voice-container border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col items-center text-center gap-gutter-md shadow-sm">
          <div className="relative flex items-center justify-center">
            {micStatus === 'listening' && (
              <span className="absolute w-20 h-20 rounded-full bg-voice/20 animate-pulse" aria-hidden="true" />
            )}
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-voice to-light-secondary-container text-on-voice flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-display-lg-mobile" aria-hidden="true">
                graphic_eq
              </span>
            </div>
          </div>

          <div>
            <span className="font-label text-label-md text-on-voice-container">
              {micStatus === 'listening' ? t(lang, 'listening') : lang === 'hi' ? 'माइक तैयार नहीं है' : 'Mic paused'}
            </span>
            <p className="font-headline text-headline-md text-light-on-surface mt-gutter-xs min-h-[28px]">
              {transcript ? `“${transcript}”` : t(lang, 'micExample')}
            </p>
          </div>

          {micError && (
            <div className="w-full p-gutter-sm rounded-md bg-warning-container text-on-warning-container font-label text-label-sm">
              {micError}
            </div>
          )}

          {/* Fallback / Quick Test Input */}
          <div className="w-full">
            <input
              type="text"
              value={transcript}
              onChange={(e) => updateTranscript(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'यहाँ बोलकर या लिखकर टेस्ट करें (जैसे: चीनी 1 किलो 68, साबुन 40)'
                  : 'Speak or type here to test (e.g. Sugar 1kg 68, Soap 40)'
              }
              className="w-full min-h-[44px] px-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md"
            />
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[48px] px-gutter-lg rounded-full bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
              <span>{t(lang, 'cancel')}</span>
            </button>
            <button
              type="button"
              onClick={handleStopAndFinish}
              className="min-h-[48px] px-gutter-xl rounded-full bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center gap-gutter-xs shadow-md active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                check_circle
              </span>
              <span>{t(lang, 'stopReview')}</span>
            </button>
          </div>
        </section>

        {/* Live Paper Parchi Table */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <header className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-b border-dashed border-light-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary">
                {t(lang, 'parchiLabel')} #{billNumber}
              </span>
              <span className="font-label text-label-sm text-on-success-container bg-success-container px-gutter-sm rounded-full">
                {combinedItems.length} {t(lang, 'itemsCount')}
              </span>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'live')}</span>
          </header>

          <div className="px-gutter-md py-gutter-xs border-b border-light-outline-variant grid grid-cols-12 text-light-on-surface-variant">
            <span className="col-span-6 font-label text-label-sm">{t(lang, 'itemCol')}</span>
            <span className="col-span-3 font-label text-label-sm text-center">{t(lang, 'qtyCol')}</span>
            <span className="col-span-3 font-label text-label-sm text-right">{t(lang, 'amountCol')}</span>
          </div>

          <ul className="divide-y divide-light-outline-variant">
            {combinedItems.map((item) => (
              <li key={item.id} className="min-h-[48px] px-gutter-md py-gutter-xs grid grid-cols-12 items-center">
                <span className="col-span-6 font-body text-body-lg text-light-on-surface">{item.name}</span>
                <span className="col-span-3 font-body text-body-md text-light-on-surface-variant text-center tabular-nums">
                  {item.qty}
                </span>
                <span className="col-span-3 font-title text-title-md text-light-on-surface text-right tabular-nums">
                  ₹{item.total}
                </span>
              </li>
            ))}
          </ul>

          <footer className="px-gutter-md py-gutter-sm border-t-2 border-dashed border-light-outline-variant flex items-center justify-between bg-light-surface-container-low">
            <span className="font-title text-title-md text-light-on-surface">{t(lang, 'totalAmount')}</span>
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">₹{liveTotal}</span>
          </footer>
        </article>
      </main>
    </div>
  );
}
