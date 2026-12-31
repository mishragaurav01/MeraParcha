import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/translations';
import type { Language, Parchi, Shop } from '../types';
import {
  buildWhatsAppParchiUrl,
  generateUpiQrDataUrl,
  isBLEConnected,
  printViaBLE,
  shareParchiImage,
} from '../utils/printer';

interface ParchiPreviewProps {
  parchi: Parchi;
  shop: Shop;
  lang: Language;
  onBackEdit: () => void;
  onNewBill: () => void;
  onSaveOnly: () => void;
}

export function ParchiPreview({ parchi, shop, lang, onBackEdit, onNewBill, onSaveOnly }: ParchiPreviewProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [printStatus, setPrintStatus] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    generateUpiQrDataUrl(shop, parchi, 136).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [shop.upi_id, shop.shop_name, parchi.bill_number, parchi.total_amount]);

  const handlePrint = async () => {
    if (isBLEConnected()) {
      const ok = await printViaBLE(parchi, shop, shop.printer_size || '58mm');
      if (ok) {
        setPrintStatus(lang === 'hi' ? 'प्रिंट हो गया ✓' : 'Printed ✓');
        return;
      }
    }
    window.print();
  };

  const handleShareImage = async () => {
    if (!receiptRef.current) return;
    try {
      await shareParchiImage(receiptRef.current, parchi.bill_number);
      setShareStatus(lang === 'hi' ? 'शेयर तैयार ✓' : 'Ready ✓');
    } catch {
      setShareStatus(lang === 'hi' ? 'त्रुटि' : 'Cancelled');
    }
  };

  const handleWhatsApp = () => {
    const url = buildWhatsAppParchiUrl(parchi, shop);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const paymentBadge =
    parchi.payment_status === 'unpaid'
      ? { label: t(lang, 'unpaidUdhaar'), cls: 'bg-warning-container text-on-warning-container', icon: 'schedule' }
      : parchi.payment_status === 'paid_upi'
      ? { label: t(lang, 'paidUpi'), cls: 'bg-success-container text-on-success-container', icon: 'check_circle' }
      : { label: t(lang, 'paidCash'), cls: 'bg-success-container text-on-success-container', icon: 'check_circle' };

  return (
    <div className="min-h-screen max-w-[390px] mx-auto bg-light-surface-container flex flex-col justify-between">
      {/* Contextual Header */}
      <header className="no-print bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin py-gutter-sm flex items-center justify-between">
        <button
          type="button"
          onClick={onBackEdit}
          className="min-h-[48px] px-gutter-sm -ml-gutter-sm rounded-md text-light-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs hover:bg-light-surface-container-low"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            arrow_back
          </span>
          <span>{t(lang, 'editBack')}</span>
        </button>
        <h1 className="font-title text-title-md text-light-on-surface">
          {t(lang, 'parchiLabel')} #{parchi.bill_number} {t(lang, 'parchiReady')}
        </h1>
        <button
          type="button"
          onClick={onNewBill}
          className="min-h-[48px] px-gutter-sm rounded-md text-light-primary font-label text-label-md inline-flex items-center gap-gutter-xs hover:bg-light-surface-container-low"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_circle_outline
          </span>
          <span>{t(lang, 'newBill')}</span>
        </button>
      </header>

      {/* Torn-Paper Digital Parchi Receipt Card */}
      <main className="flex-1 p-page-margin flex flex-col justify-center">
        <div
          ref={receiptRef}
          className={`drop-shadow-sm ${shop.printer_size === '80mm' ? 'print-receipt-80mm' : 'print-receipt-58mm'}`}
        >
          <svg
            viewBox="0 0 360 10"
            preserveAspectRatio="none"
            className="no-print w-full h-2.5 text-light-surface-container-lowest block"
            aria-hidden="true"
          >
            <polygon
              fill="currentColor"
              points="0,10 10,0 20,10 30,0 40,10 50,0 60,10 70,0 80,10 90,0 100,10 110,0 120,10 130,0 140,10 150,0 160,10 170,0 180,10 190,0 200,10 210,0 220,10 230,0 240,10 250,0 260,10 270,0 280,10 290,0 300,10 310,0 320,10 330,0 340,10 350,0 360,10"
            />
          </svg>

          <article className="bg-light-surface-container-lowest border-x border-light-outline-variant overflow-hidden">
            <header className="bg-light-surface-container-low border-b border-dashed border-light-outline-variant p-gutter-lg text-center flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-light-on-surface">{shop.shop_name}</h2>
              {parchi.customer_name && (
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  {parchi.customer_name} {parchi.customer_phone ? `• ${parchi.customer_phone}` : ''}
                </p>
              )}
              <div className="flex items-center justify-center gap-gutter-md pt-gutter-xs">
                <span className="font-mono text-mono-md text-light-primary">
                  #{parchi.bill_number}
                </span>
                <span className="text-light-on-surface-variant">•</span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  {parchi.bill_date}
                </span>
              </div>
            </header>

            <div className="p-gutter-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                    <th className="pb-gutter-sm font-label text-label-sm">{t(lang, 'itemCol')}</th>
                    <th className="pb-gutter-sm font-label text-label-sm text-center">{t(lang, 'qtyCol')}</th>
                    <th className="pb-gutter-sm font-label text-label-sm text-right">{t(lang, 'amountCol')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {parchi.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-gutter-md font-body text-body-md text-light-on-surface">{item.name}</td>
                      <td className="py-gutter-md font-body text-body-md text-light-on-surface-variant text-center tabular-nums">
                        {item.qty}
                      </td>
                      <td className="py-gutter-md font-title text-title-md text-light-on-surface text-right tabular-nums">
                        ₹{item.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-gutter-md pt-gutter-md border-t-2 border-dashed border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {t(lang, 'totalAmount')} ({parchi.items.length} {t(lang, 'itemsCount')})
                  </span>
                  <span
                    className={`font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full inline-flex items-center gap-gutter-xs w-fit ${paymentBadge.cls}`}
                  >
                    <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                      {paymentBadge.icon}
                    </span>
                    {paymentBadge.label}
                  </span>
                </div>
                <span className="font-display text-display-lg-mobile text-light-on-surface tabular-nums">
                  ₹{parchi.total_amount}
                </span>
              </div>

              {qrDataUrl && (
                <div className="mt-gutter-md pt-gutter-md border-t border-dashed border-light-outline-variant flex flex-col items-center gap-gutter-xs text-center">
                  <img
                    src={qrDataUrl}
                    alt={`UPI QR ₹${parchi.total_amount}`}
                    className="w-28 h-28 rounded-sm border border-light-outline-variant bg-white p-1"
                  />
                  <span className="font-label text-label-sm text-light-on-surface font-semibold">
                    {lang === 'hi'
                      ? `स्कैन करें और ₹${parchi.total_amount} भुगतान करें`
                      : `Scan & Pay ₹${parchi.total_amount}`}
                  </span>
                </div>
              )}

              <div className="mt-gutter-sm p-gutter-sm rounded-sm bg-light-surface-container-low flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                  {shop.upi_id ? `UPI: ${shop.upi_id}` : shop.shop_code}
                </span>
                <span className="font-label text-label-sm text-light-primary shrink-0">MeraParcha</span>
              </div>
            </div>
          </article>

          <svg
            viewBox="0 0 360 10"
            preserveAspectRatio="none"
            className="no-print w-full h-2.5 text-light-surface-container-lowest block"
            aria-hidden="true"
          >
            <polygon
              fill="currentColor"
              points="0,0 10,10 20,0 30,10 40,0 50,10 60,0 70,10 80,0 90,10 100,0 110,10 120,0 130,10 140,0 150,10 160,0 170,10 180,0 190,10 200,0 210,10 220,0 230,10 240,0 250,10 260,0 270,10 280,0 290,10 300,0 310,10 320,0 330,10 340,0 350,10 360,0"
            />
          </svg>
        </div>
      </main>

      {/* 1-Tap Print, WhatsApp & Share Actions */}
      <footer className="no-print bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant p-page-margin flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={handlePrint}
          className="min-h-[52px] w-full px-gutter-xl py-gutter-md rounded-md bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-md active:scale-[0.98]"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            print
          </span>
          <span>{printStatus || t(lang, 'printBtn')}</span>
        </button>

        <div className="grid grid-cols-3 gap-gutter-xs">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="min-h-[48px] px-gutter-sm rounded-md bg-gradient-to-r from-success to-light-primary-container text-on-success font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs shadow-sm"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chat
            </span>
            <span>{t(lang, 'whatsappShare')}</span>
          </button>

          <button
            type="button"
            onClick={onSaveOnly}
            className="min-h-[48px] px-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              bookmark_added
            </span>
            <span>{t(lang, 'saveParchi')}</span>
          </button>

          <button
            type="button"
            onClick={handleShareImage}
            className="min-h-[48px] px-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm inline-flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              share
            </span>
            <span>{shareStatus || t(lang, 'pdfImageShare')}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
