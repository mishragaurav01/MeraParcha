import { useEffect, useState } from 'react';
import { t } from '../i18n/translations';
import type { Language, Parchi, ParchiItem, PaymentStatus, SavedItem, Shop } from '../types';

interface NewParchiEditorProps {
  shop: Shop;
  lang: Language;
  billNumber: number;
  items: ParchiItem[];
  paymentStatus: PaymentStatus;
  customerName: string;
  customerPhone: string;
  savedItems: SavedItem[];
  heldBills: Parchi[];
  isOnline: boolean;
  onToggleLang: () => void;
  onChangeItems: (items: ParchiItem[]) => void;
  onChangePayment: (status: PaymentStatus) => void;
  onChangeCustomer: (name: string, phone: string) => void;
  onHoldBill: () => void;
  onResumeBill: (bill: Parchi) => void;
  onOpenVoice: () => void;
  onPreview: () => void;
}

export function NewParchiEditor({
  shop,
  lang,
  billNumber,
  items,
  paymentStatus,
  customerName,
  customerPhone,
  savedItems,
  heldBills,
  isOnline,
  onToggleLang,
  onChangeItems,
  onChangePayment,
  onChangeCustomer,
  onHoldBill,
  onResumeBill,
  onOpenVoice,
  onPreview,
}: NewParchiEditorProps) {
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState(1);
  const [newPrice, setNewPrice] = useState('');
  const [showCustomer, setShowCustomer] = useState(Boolean(customerName || customerPhone));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editQty, setEditQty] = useState('');
  const [editTotal, setEditTotal] = useState('');
  const [heldToast, setHeldToast] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Detect soft keyboard via visualViewport so sticky total bar stays above keyboard cleanly
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      setKeyboardOpen(window.innerHeight - vv.height > 140);
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

  const grandTotal = items.reduce((sum, item) => sum + item.total, 0);

  const handleAddManual = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleanName = newName.trim();
    const priceNum = parseInt(newPrice, 10);
    if (!cleanName || isNaN(priceNum) || priceNum <= 0) return;

    const item: ParchiItem = {
      id: crypto.randomUUID(),
      name: cleanName,
      qty: String(newQty),
      rate: Math.round(priceNum / newQty),
      total: Math.round(priceNum),
    };
    onChangeItems([...items, item]);
    setNewName('');
    setNewQty(1);
    setNewPrice('');
  };

  const handleQuickChip = (saved: SavedItem) => {
    const item: ParchiItem = {
      id: crypto.randomUUID(),
      name: saved.name,
      qty: saved.default_qty || '1',
      rate: saved.last_rate,
      total: saved.last_rate,
    };
    onChangeItems([...items, item]);
  };

  const startInlineEdit = (item: ParchiItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditQty(item.qty);
    setEditTotal(String(item.total));
  };

  const saveInlineEdit = (id: string) => {
    const parsedTotal = parseInt(editTotal, 10);
    if (!isNaN(parsedTotal) && parsedTotal > 0) {
      onChangeItems(
        items.map((it) =>
          it.id === id
            ? {
                ...it,
                name: editName.trim() || it.name,
                qty: editQty.trim() || it.qty,
                total: Math.round(parsedTotal),
                rate: Math.round(parsedTotal),
              }
            : it
        )
      );
    }
    setEditingId(null);
  };

  const removeItem = (id: string) => {
    onChangeItems(items.filter((it) => it.id !== id));
  };

  const handleHoldClick = () => {
    if (items.length === 0) return;
    onHoldBill();
    setHeldToast(true);
    setTimeout(() => setHeldToast(false), 1800);
  };

  // Show top 6 saved items or filtered suggestions while typing
  const filteredChips = newName.trim()
    ? savedItems.filter((s) => s.name.toLowerCase().includes(newName.trim().toLowerCase())).slice(0, 6)
    : savedItems.slice(0, 6);

  return (
    <div className={`min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col relative ${keyboardOpen ? 'pb-24' : 'pb-40'}`}>
      {/* Top App Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm sticky top-0 z-20">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <img src="/logo.jpg" alt="MeraParcha" className="w-10 h-10 rounded-md object-cover shrink-0 shadow-sm" />
          <div className="min-w-0">
            <h1 className="font-title text-title-md text-light-on-surface truncate">{shop.shop_name}</h1>
            <div className="flex items-center gap-gutter-xs">
              <span className="font-mono text-label-sm text-light-primary">
                {t(lang, 'parchiLabel')} #{billNumber}
              </span>
              <span className="text-light-on-surface-variant">•</span>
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

      {/* Hold & Resume Strip */}
      <section
        aria-label="रुके हुए पर्चे"
        className="no-scrollbar bg-light-surface-container-low border-b border-light-outline-variant px-page-margin py-gutter-sm flex items-center gap-gutter-sm overflow-x-auto"
      >
        <button
          type="button"
          onClick={handleHoldClick}
          disabled={items.length === 0}
          className="min-h-[48px] px-gutter-md rounded-full bg-light-surface-container-lowest border border-light-outline text-light-primary font-label text-label-md inline-flex items-center gap-gutter-xs shrink-0 disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            pause
          </span>
          <span>{heldToast ? t(lang, 'heldSuccess') : t(lang, 'holdBill')}</span>
        </button>

        {heldBills.map((hb) => (
          <button
            key={hb.id}
            type="button"
            onClick={() => onResumeBill(hb)}
            className="min-h-[48px] px-gutter-md rounded-full bg-warning-container text-on-warning-container border border-light-outline-variant font-label text-label-md inline-flex items-center gap-gutter-xs shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              play_circle
            </span>
            <span className="tabular-nums">
              {hb.customer_name || `#${hb.bill_number}`} • ₹{hb.total_amount}
            </span>
          </button>
        ))}
      </section>

      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        {/* Live Paper Parchi Receipt Pad */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
          <header className="bg-light-surface-container-low border-b border-dashed border-light-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between">
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant">{t(lang, 'parchiLabel')}</span>
              <span className="font-mono text-mono-md text-light-primary ml-gutter-xs">#{billNumber}</span>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {new Date().toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </header>

          <div className="px-gutter-md py-gutter-xs border-b border-light-outline-variant grid grid-cols-12 text-light-on-surface-variant">
            <span className="col-span-6 font-label text-label-sm">{t(lang, 'itemCol')}</span>
            <span className="col-span-3 font-label text-label-sm text-center">{t(lang, 'qtyCol')}</span>
            <span className="col-span-3 font-label text-label-sm text-right">{t(lang, 'amountCol')}</span>
          </div>

          <ul className="divide-y divide-light-outline-variant">
            {items.length === 0 ? (
              <li className="px-gutter-md py-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
                {lang === 'hi' ? 'माइक से बोलें या नीचे से सामान जोड़ें' : 'Speak into mic or add items below'}
              </li>
            ) : (
              items.map((item) =>
                editingId === item.id ? (
                  <li key={item.id} className="px-gutter-sm py-gutter-sm bg-light-surface-container-low flex flex-col gap-gutter-xs">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder={lang === 'hi' ? 'सामान का नाम लिखें' : 'Item name'}
                      aria-label={lang === 'hi' ? 'सामान का नाम बदलें' : 'Edit item name'}
                      autoFocus
                      className="w-full min-h-[44px] px-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-primary font-body text-body-md text-light-on-surface"
                    />
                    <div className="flex items-center gap-gutter-xs">
                      <input
                        type="text"
                        value={editQty}
                        onChange={(e) => setEditQty(e.target.value)}
                        aria-label="मात्रा बदलें"
                        className="flex-1 min-h-[44px] px-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-outline text-center font-body text-body-md"
                      />
                      <input
                        type="number"
                        inputMode="numeric"
                        value={editTotal}
                        onChange={(e) => setEditTotal(e.target.value)}
                        aria-label="रकम बदलें"
                        className="w-24 min-h-[44px] px-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-outline text-right font-body text-body-md tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => saveInlineEdit(item.id)}
                        aria-label="सेव करें"
                        className="min-w-[44px] min-h-[44px] px-gutter-md rounded-sm bg-success text-on-success font-label text-label-md inline-flex items-center justify-center shrink-0"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          check
                        </span>
                      </button>
                    </div>
                  </li>
                ) : (
                  <li key={item.id} className="min-h-[48px] px-gutter-md py-gutter-xs grid grid-cols-12 items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => startInlineEdit(item)}
                      className="col-span-6 text-left font-body text-body-lg text-light-on-surface font-semibold truncate"
                    >
                      {item.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => startInlineEdit(item)}
                      className="col-span-3 font-body text-body-md text-light-on-surface-variant text-center tabular-nums"
                    >
                      {item.qty}
                    </button>
                    <div className="col-span-3 flex items-center justify-end gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => startInlineEdit(item)}
                        className="font-title text-title-md text-light-on-surface tabular-nums"
                      >
                        ₹{item.total}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`${item.name} हटाएं`}
                        className="w-8 h-8 rounded-full text-light-error inline-flex items-center justify-center hover:bg-light-error-container"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>
                  </li>
                )
              )
            )}
          </ul>

          {/* 1-Tap Saved Items Autocomplete Chips */}
          {filteredChips.length > 0 && (
            <div
              aria-label="पसंदीदा सामान (1-टैप जोड़ें)"
              className="no-scrollbar px-gutter-sm pt-gutter-sm bg-light-surface-container-low border-t border-dashed border-light-outline-variant flex items-center gap-gutter-xs overflow-x-auto"
            >
              {filteredChips.map((saved) => (
                <button
                  key={saved.id}
                  type="button"
                  onClick={() => handleQuickChip(saved)}
                  className="min-h-[40px] px-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm inline-flex items-center gap-gutter-xs shrink-0 hover:bg-light-surface-variant"
                >
                  <span>
                    + {saved.name} {saved.default_qty !== '1' ? saved.default_qty : ''} • ₹{saved.last_rate}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Inline Write-Next-Line Row */}
          <form onSubmit={handleAddManual} className="p-gutter-sm bg-light-surface-container-low flex items-center gap-gutter-xs">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t(lang, 'nextItemPlaceholder')}
              aria-label={t(lang, 'nextItemPlaceholder')}
              className="flex-1 min-w-0 min-h-[48px] px-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary"
            />
            <div className="flex items-center justify-between min-h-[48px] px-gutter-xs rounded-sm bg-light-surface-container-lowest border border-light-outline shrink-0">
              <button
                type="button"
                onClick={() => setNewQty((q) => Math.max(1, q - 1))}
                aria-label="मात्रा घटाएं"
                className="w-6 h-10 flex items-center justify-center text-light-on-surface font-label text-label-lg"
              >
                −
              </button>
              <span className="font-label text-label-md text-light-on-surface tabular-nums px-gutter-xs">{newQty}</span>
              <button
                type="button"
                onClick={() => setNewQty((q) => q + 1)}
                aria-label="मात्रा बढ़ाएं"
                className="w-6 h-10 flex items-center justify-center text-light-primary font-label text-label-lg"
              >
                +
              </button>
            </div>
            <input
              type="number"
              inputMode="numeric"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="₹"
              aria-label={t(lang, 'amountCol')}
              className="w-16 min-h-[48px] px-gutter-sm rounded-sm bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md tabular-nums placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary shrink-0"
            />
            <button
              type="submit"
              aria-label="सामान जोड़ें"
              className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-sm bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary inline-flex items-center justify-center shadow-sm shrink-0 active:scale-95"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                add
              </span>
            </button>
          </form>

          <footer className="px-gutter-md py-gutter-sm border-t-2 border-dashed border-light-outline-variant flex items-center justify-between bg-light-surface-container-lowest">
            <span className="font-title text-title-md text-light-on-surface">
              {t(lang, 'totalAmount')} ({items.length} {t(lang, 'itemsCount')})
            </span>
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">₹{grandTotal}</span>
          </footer>
        </article>

        {/* Hero Voice Mic Button */}
        <button
          type="button"
          onClick={onOpenVoice}
          className="w-full min-h-[56px] px-gutter-xl py-gutter-sm rounded-full bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-md shadow-md active:scale-[0.98] transition-all duration-state-change"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            mic
          </span>
          <span className="font-headline text-headline-md">{t(lang, 'speakAdd')}</span>
        </button>

        {/* Payment Stamp Pills + Optional Customer */}
        <section className="flex flex-col gap-gutter-xs">
          <div className="grid grid-cols-3 gap-gutter-sm" role="radiogroup" aria-label="भुगतान का तरीका">
            <button
              type="button"
              aria-checked={paymentStatus === 'paid_cash'}
              onClick={() => onChangePayment('paid_cash')}
              className={`min-h-[48px] px-gutter-sm rounded-full font-label text-label-md inline-flex items-center justify-center gap-gutter-xs ${
                paymentStatus === 'paid_cash'
                  ? 'bg-success text-on-success shadow-sm'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                payments
              </span>
              <span>{t(lang, 'cash')}</span>
            </button>

            <button
              type="button"
              aria-checked={paymentStatus === 'paid_upi'}
              onClick={() => onChangePayment('paid_upi')}
              className={`min-h-[48px] px-gutter-sm rounded-full font-label text-label-md inline-flex items-center justify-center gap-gutter-xs ${
                paymentStatus === 'paid_upi'
                  ? 'bg-success text-on-success shadow-sm'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                qr_code_2
              </span>
              <span>{t(lang, 'upi')}</span>
            </button>

            <button
              type="button"
              aria-checked={paymentStatus === 'unpaid'}
              onClick={() => onChangePayment('unpaid')}
              className={`min-h-[48px] px-gutter-sm rounded-full font-label text-label-md inline-flex items-center justify-center gap-gutter-xs ${
                paymentStatus === 'unpaid'
                  ? 'bg-warning-container text-on-warning-container shadow-sm border border-warning'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                schedule
              </span>
              <span>{t(lang, 'udhaar')}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowCustomer((s) => !s)}
            className="min-h-[44px] px-gutter-xs rounded-md text-light-primary font-label text-label-md inline-flex items-center gap-gutter-xs w-fit"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person_add
            </span>
            <span>{t(lang, 'addCustomer')}</span>
          </button>

          {showCustomer && (
            <div className="grid grid-cols-2 gap-gutter-sm">
              <input
                type="text"
                value={customerName}
                onChange={(e) => onChangeCustomer(e.target.value, customerPhone)}
                placeholder={t(lang, 'customerPlaceholder')}
                className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary"
              />
              <input
                type="tel"
                inputMode="tel"
                value={customerPhone}
                onChange={(e) => onChangeCustomer(customerName, e.target.value)}
                placeholder="WhatsApp No."
                className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-2 focus:ring-light-primary"
              />
            </div>
          )}
        </section>
      </main>

      {/* Sticky Keyboard-Safe Grand Total Bar */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 w-full max-w-[390px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-md shadow-sm ${
          keyboardOpen ? 'bottom-0' : 'bottom-[57px]'
        }`}
      >
        <div>
          <span className="font-label text-label-sm text-light-on-surface-variant block">{t(lang, 'totalAmount')}</span>
          <span className="font-display text-display-lg-mobile text-light-on-surface tabular-nums">₹{grandTotal}</span>
        </div>
        <button
          type="button"
          onClick={onPreview}
          disabled={items.length === 0}
          className="min-h-[52px] px-gutter-lg py-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md disabled:opacity-50"
        >
          <span>{t(lang, 'previewSend')}</span>
          <span className="material-symbols-outlined" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </div>
  );
}
