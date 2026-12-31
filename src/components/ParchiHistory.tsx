import { useState } from 'react';
import { getTodayDateStr, getYesterdayDateStr } from '../db/dexie';
import { t } from '../i18n/translations';
import type { Language, Parchi, Shop } from '../types';

interface ParchiHistoryProps {
  shop: Shop;
  lang: Language;
  bills: Parchi[];
  heldBills: Parchi[];
  onViewBill: (bill: Parchi) => void;
  onEditBill: (bill: Parchi) => void;
  onMarkPaid: (billId: string) => void;
  onDeleteBill: (billId: string) => void;
  onResumeHeld: (bill: Parchi) => void;
}

export function ParchiHistory({
  shop,
  lang,
  bills,
  heldBills,
  onViewBill,
  onEditBill,
  onMarkPaid,
  onDeleteBill,
  onResumeHeld,
}: ParchiHistoryProps) {
  const [subTab, setSubTab] = useState<'saved' | 'held'>('saved');
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday' | 'all'>('today');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Parchi | null>(null);

  const todayStr = getTodayDateStr();
  const yesterdayStr = getYesterdayDateStr();

  const todayBills = bills.filter((b) => b.bill_date === todayStr);
  const todayTotal = todayBills.reduce((sum, b) => sum + b.total_amount, 0);
  const todayPaid = todayBills
    .filter((b) => b.payment_status !== 'unpaid')
    .reduce((sum, b) => sum + b.total_amount, 0);
  const todayUnpaid = todayTotal - todayPaid;
  const pendingSyncCount = bills.filter((b) => b.sync_status === 'pending').length;

  const filteredBills = bills.filter((b) => {
    if (dateFilter === 'today' && b.bill_date !== todayStr) return false;
    if (dateFilter === 'yesterday' && b.bill_date !== yesterdayStr) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(b.bill_number).includes(q) ||
      (b.customer_name || '').toLowerCase().includes(q) ||
      b.items.some((it) => it.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface flex flex-col relative pb-24">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm sticky top-0 z-20">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">{t(lang, 'navHistory')}</h1>
          <p className="font-label text-label-sm text-light-on-surface-variant">{shop.shop_name}</p>
        </div>
        <span
          className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${
            pendingSyncCount === 0
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          {pendingSyncCount === 0
            ? lang === 'hi'
              ? 'सिंक हो गया'
              : 'Synced'
            : `${pendingSyncCount} ${lang === 'hi' ? 'बाकी' : 'pending'}`}
        </span>
      </header>

      <main className="flex-1 px-page-margin py-gutter-md flex flex-col gap-gutter-md">
        {/* 2-Tab Switcher: Saved Bills vs Held Bills */}
        <div
          className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container border border-light-outline-variant"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'saved'}
            onClick={() => setSubTab('saved')}
            className={`min-h-[48px] rounded-sm font-label text-label-md ${
              subTab === 'saved'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            {t(lang, 'savedBillsTab')} ({bills.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'held'}
            onClick={() => setSubTab('held')}
            className={`min-h-[48px] rounded-sm font-label text-label-md ${
              subTab === 'held'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            {t(lang, 'heldBillsTab')} ({heldBills.length})
          </button>
        </div>

        {subTab === 'saved' ? (
          <div className="flex flex-col gap-gutter-md">
            {/* Today's Billing Summary Card */}
            <article className="bg-gradient-to-br from-light-primary to-light-primary-container text-light-on-primary rounded-lg p-gutter-lg shadow-md flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-primary">{t(lang, 'todaySummary')}</h2>
                <span className="font-label text-label-md text-light-on-primary-container tabular-nums">
                  {todayBills.length} {t(lang, 'parchiLabel')}
                </span>
              </header>

              <div className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-light-on-primary-container block">
                    {t(lang, 'totalSales')}
                  </span>
                  <span className="font-display text-display-lg-mobile text-light-on-primary tabular-nums">
                    ₹{todayTotal}
                  </span>
                </div>
                <div className="flex gap-gutter-sm">
                  <div className="px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container text-right">
                    <span className="font-label text-label-sm block">{t(lang, 'cashUpi')}</span>
                    <span className="font-title text-title-md tabular-nums">₹{todayPaid}</span>
                  </div>
                  <div className="px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container text-right">
                    <span className="font-label text-label-sm block">{t(lang, 'unpaidLabel')}</span>
                    <span className="font-title text-title-md tabular-nums">₹{todayUnpaid}</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Search & Date Filter Bar */}
            <section className="flex flex-col gap-gutter-sm">
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t(lang, 'searchPlaceholder')}
                  aria-label={t(lang, 'searchPlaceholder')}
                  className="w-full min-h-[48px] pl-11 pr-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex items-center gap-gutter-sm">
                {(
                  [
                    ['today', 'filterToday'],
                    ['yesterday', 'filterYesterday'],
                    ['all', 'filterAll'],
                  ] as const
                ).map(([key, labelKey]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={dateFilter === key}
                    onClick={() => setDateFilter(key)}
                    className={`min-h-[48px] px-gutter-lg rounded-full font-label text-label-md ${
                      dateFilter === key
                        ? 'bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary shadow-sm'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {t(lang, labelKey)}
                  </button>
                ))}
              </div>
            </section>

            {/* Bill List */}
            <section aria-label="पर्चों की सूची" className="flex flex-col gap-gutter-sm">
              {filteredBills.length === 0 ? (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                  {lang === 'hi' ? 'कोई पर्चा नहीं मिला' : 'No bills found'}
                </div>
              ) : (
                filteredBills.map((bill) => (
                  <article
                    key={bill.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs"
                  >
                    <header className="flex items-center justify-between">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-mono text-mono-md text-light-primary">#{bill.bill_number}</span>
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {bill.customer_name || (lang === 'hi' ? 'नकद ग्राहक' : 'Walk-in Customer')}
                        </h3>
                      </div>
                      <span
                        className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full ${
                          bill.payment_status === 'unpaid'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {bill.payment_status === 'unpaid'
                          ? t(lang, 'udhaar')
                          : bill.payment_status === 'paid_upi'
                          ? t(lang, 'upi')
                          : t(lang, 'cash')}
                      </span>
                    </header>

                    <p className="font-body text-body-md text-light-on-surface-variant truncate">
                      {bill.items.map((it) => `${it.name} (${it.qty})`).join(', ')} • {bill.bill_date}
                    </p>

                    <footer className="flex items-center justify-between pt-gutter-xs border-t border-dashed border-light-outline-variant">
                      <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                        ₹{bill.total_amount}
                      </span>

                      <div className="flex items-center gap-gutter-xs">
                        {bill.payment_status === 'unpaid' && (
                          <button
                            type="button"
                            onClick={() => onMarkPaid(bill.id)}
                            className="min-h-[48px] px-gutter-sm rounded-md bg-success-container text-on-success-container font-label text-label-sm inline-flex items-center"
                          >
                            {t(lang, 'markPaid')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onViewBill(bill)}
                          className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-low text-light-primary font-label text-label-md inline-flex items-center gap-gutter-xs"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            visibility
                          </span>
                          <span>{t(lang, 'view')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditBill(bill)}
                          aria-label={t(lang, 'editBack')}
                          className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-md text-light-primary inline-flex items-center justify-center hover:bg-light-surface-container-low"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            edit
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(bill)}
                          aria-label={`Delete #${bill.bill_number}`}
                          className="w-12 h-12 min-h-[48px] min-w-[48px] rounded-md text-light-error inline-flex items-center justify-center hover:bg-light-error-container"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete_outline
                          </span>
                        </button>
                      </div>
                    </footer>
                  </article>
                ))
              )}
            </section>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {heldBills.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                {lang === 'hi' ? 'कोई रुका हुआ पर्चा नहीं है' : 'No held bills'}
              </div>
            ) : (
              heldBills.map((hb) => (
                <article
                  key={hb.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs"
                >
                  <header className="flex items-center justify-between">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-md text-light-primary">#{hb.bill_number}</span>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {hb.customer_name || (lang === 'hi' ? 'रुका हुआ ग्राहक' : 'Held Customer')}
                      </h3>
                    </div>
                    <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container">
                      {lang === 'hi' ? 'रुका हुआ' : 'Held'}
                    </span>
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant truncate">
                    {hb.items.map((it) => `${it.name} (${it.qty})`).join(', ')}
                  </p>
                  <footer className="flex items-center justify-between pt-gutter-xs border-t border-dashed border-light-outline-variant">
                    <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      ₹{hb.total_amount}
                    </span>
                    <button
                      type="button"
                      onClick={() => onResumeHeld(hb)}
                      className="min-h-[48px] px-gutter-lg rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-md inline-flex items-center gap-gutter-xs shadow-sm"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        play_arrow
                      </span>
                      <span>{t(lang, 'resumeBill')}</span>
                    </button>
                  </footer>
                </article>
              ))
            )}
          </div>
        )}
      </main>

      {/* Soft Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-inverse-surface/60 flex items-center justify-center p-page-margin"
        >
          <div className="w-full max-w-[340px] bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              #{deleteTarget.bill_number} — {t(lang, 'deleteTitle')}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{t(lang, 'deleteBody')}</p>
            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[48px] rounded-md bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg"
              >
                {t(lang, 'keepBtn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteBill(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="min-h-[48px] rounded-md bg-light-error text-light-on-error font-label text-label-lg"
              >
                {t(lang, 'confirmDeleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
