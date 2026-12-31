import { t } from '../i18n/translations';
import type { Language } from '../types';

export type NavTab = 'new' | 'history' | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  lang: Language;
  onSelect: (tab: NavTab) => void;
}

export function BottomNav({ activeTab, lang, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="मुख्य नेविगेशन"
      className="no-print fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant grid grid-cols-3"
    >
      <button
        type="button"
        onClick={() => onSelect('new')}
        aria-current={activeTab === 'new' ? 'page' : undefined}
        className={`min-h-[56px] py-gutter-xs flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
          activeTab === 'new'
            ? 'text-light-primary bg-light-surface-variant'
            : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
        }`}
      >
        <span
          className="material-symbols-outlined"
          style={activeTab === 'new' ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          mic
        </span>
        <span className="font-label text-label-sm">{t(lang, 'navNew')}</span>
      </button>

      <button
        type="button"
        onClick={() => onSelect('history')}
        aria-current={activeTab === 'history' ? 'page' : undefined}
        className={`min-h-[56px] py-gutter-xs flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
          activeTab === 'history'
            ? 'text-light-primary bg-light-surface-variant'
            : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
        }`}
      >
        <span
          className="material-symbols-outlined"
          style={activeTab === 'history' ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          history
        </span>
        <span className="font-label text-label-sm">{t(lang, 'navHistory')}</span>
      </button>

      <button
        type="button"
        onClick={() => onSelect('settings')}
        aria-current={activeTab === 'settings' ? 'page' : undefined}
        className={`min-h-[56px] py-gutter-xs flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
          activeTab === 'settings'
            ? 'text-light-primary bg-light-surface-variant'
            : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
        }`}
      >
        <span
          className="material-symbols-outlined"
          style={activeTab === 'settings' ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          settings
        </span>
        <span className="font-label text-label-sm">{t(lang, 'navSettings')}</span>
      </button>
    </nav>
  );
}
