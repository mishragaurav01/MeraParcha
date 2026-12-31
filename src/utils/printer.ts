import { toPng } from 'html-to-image';
import QRCode from 'qrcode';
import type { Parchi, PrinterSize, Shop } from '../types';

export function buildUpiPaymentUri(shop: Shop, parchi: Parchi): string | null {
  const upiId = shop.upi_id?.trim();
  if (!upiId || parchi.total_amount <= 0) return null;
  const params = new URLSearchParams({
    pa: upiId,
    pn: shop.shop_name,
    am: String(parchi.total_amount),
    cu: 'INR',
    tn: `Parchi #${parchi.bill_number}`,
  });
  return `upi://pay?${params.toString()}`;
}

export async function generateUpiQrDataUrl(shop: Shop, parchi: Parchi, width = 140): Promise<string | null> {
  const uri = buildUpiPaymentUri(shop, parchi);
  if (!uri) return null;
  return QRCode.toDataURL(uri, {
    width,
    margin: 1,
    color: { dark: '#1C1C18', light: '#FFFFFF' },
  });
}

let connectedBleCharacteristic: any = null;

// Common BLE printer GATT service UUIDs used by 58mm/80mm thermal printers
const BLE_PRINTER_SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
];

export function isBLEConnected(): boolean {
  return Boolean(connectedBleCharacteristic);
}

export async function connectBLEPrinter(): Promise<{ ok: boolean; deviceName?: string; error?: string }> {
  const nav = navigator as any;
  if (!nav.bluetooth) {
    return { ok: false, error: 'Web Bluetooth not supported on this browser' };
  }

  try {
    const device = await nav.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: BLE_PRINTER_SERVICES,
    });

    const server = await device.gatt.connect();
    for (const serviceUuid of BLE_PRINTER_SERVICES) {
      try {
        const service = await server.getPrimaryService(serviceUuid);
        const chars = await service.getCharacteristics();
        const writable = chars.find((c: any) => c.properties.write || c.properties.writeWithoutResponse);
        if (writable) {
          connectedBleCharacteristic = writable;
          return { ok: true, deviceName: device.name || 'Thermal Printer' };
        }
      } catch {
        // Try next known printer service UUID
      }
    }

    return { ok: false, error: 'Printer connected but no writable print service found. Use Android Print.' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Bluetooth cancelled' };
  }
}

function encodeCanvasToEscPosRaster(canvas: HTMLCanvasElement): Uint8Array {
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8Array();
  const width = canvas.width;
  const height = canvas.height;
  const imgData = ctx.getImageData(0, 0, width, height).data;

  const widthBytes = Math.ceil(width / 8);
  const header = [0x1b, 0x40, 0x1d, 0x76, 0x30, 0x00, widthBytes & 0xff, (widthBytes >> 8) & 0xff, height & 0xff, (height >> 8) & 0xff];
  const raster = new Uint8Array(header.length + widthBytes * height + 4);
  raster.set(header, 0);

  let offset = header.length;
  for (let y = 0; y < height; y++) {
    for (let xByte = 0; xByte < widthBytes; xByte++) {
      let byte = 0;
      for (let bit = 0; bit < 8; bit++) {
        const x = xByte * 8 + bit;
        if (x < width) {
          const idx = (y * width + x) * 4;
          const lum = 0.299 * imgData[idx] + 0.587 * imgData[idx + 1] + 0.114 * imgData[idx + 2];
          if (lum < 160) {
            byte |= 1 << (7 - bit);
          }
        }
      }
      raster[offset++] = byte;
    }
  }

  // Feed 3 lines & cut
  raster.set([0x1b, 0x64, 0x03, 0x0a], offset);
  return raster;
}

export async function printViaBLE(parchi: Parchi, shop: Shop, size: PrinterSize): Promise<boolean> {
  if (!connectedBleCharacteristic) return false;

  const qrDataUrl = await generateUpiQrDataUrl(shop, parchi, 160);
  const widthPx = size === '80mm' ? 576 : 384;
  const lineHeight = 30;
  const totalHeight = 200 + parchi.items.length * lineHeight + (qrDataUrl ? 190 : 0);

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, widthPx, totalHeight);
  ctx.fillStyle = '#000000';
  ctx.textBaseline = 'top';

  let y = 12;
  ctx.font = 'bold 24px "Noto Sans Devanagari", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(shop.shop_name, widthPx / 2, y);
  y += 34;

  ctx.font = '16px "Noto Sans Devanagari", sans-serif';
  ctx.fillText(`बिल #${parchi.bill_number} • ${parchi.bill_date}`, widthPx / 2, y);
  y += 28;

  ctx.beginPath();
  ctx.moveTo(8, y);
  ctx.lineTo(widthPx - 8, y);
  ctx.stroke();
  y += 12;

  ctx.textAlign = 'left';
  ctx.font = '18px "Noto Sans Devanagari", sans-serif';
  for (const item of parchi.items) {
    ctx.textAlign = 'left';
    ctx.fillText(`${item.name} (${item.qty})`, 8, y);
    ctx.textAlign = 'right';
    ctx.fillText(`₹${item.total}`, widthPx - 8, y);
    y += lineHeight;
  }

  y += 8;
  ctx.beginPath();
  ctx.moveTo(8, y);
  ctx.lineTo(widthPx - 8, y);
  ctx.stroke();
  y += 12;

  ctx.font = 'bold 24px "Noto Sans Devanagari", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('कुल रकम:', 8, y);
  ctx.textAlign = 'right';
  ctx.fillText(`₹${parchi.total_amount}`, widthPx - 8, y);
  y += 38;

  if (qrDataUrl) {
    const img = new Image();
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = qrDataUrl;
    });
    const qrSize = 140;
    ctx.drawImage(img, (widthPx - qrSize) / 2, y, qrSize, qrSize);
    y += qrSize + 6;
    ctx.font = '14px "Noto Sans Devanagari", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Scan & Pay ₹${parchi.total_amount} (${shop.upi_id})`, widthPx / 2, y);
  }

  const bytes = encodeCanvasToEscPosRaster(canvas);
  const chunkSize = 180;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.slice(i, i + chunkSize);
    await connectedBleCharacteristic.writeValue(chunk);
  }
  return true;
}

export function buildWhatsAppParchiUrl(parchi: Parchi, shop: Shop): string {
  const lines: string[] = [
    `*${shop.shop_name}*`,
    `पर्चा #${parchi.bill_number} (${parchi.bill_date})`,
    parchi.customer_name ? `ग्राहक: ${parchi.customer_name}` : '',
    '------------------',
    ...parchi.items.map((item) => `• ${item.name} (${item.qty}) — ₹${item.total}`),
    '------------------',
    `*कुल रकम: ₹${parchi.total_amount}*`,
    parchi.payment_status === 'unpaid' ? 'स्थिति: उधार / बाकी' : 'स्थिति: भुगतान पूरा ✓',
    shop.upi_id ? `UPI ID: ${shop.upi_id}` : '',
    '',
    '_MeraParcha से बनाया गया_',
  ].filter(Boolean);

  const text = encodeURIComponent(lines.join('\n'));
  const phone = parchi.customer_phone?.replace(/\D/g, '');
  if (phone && phone.length >= 10) {
    const formatted = phone.length === 10 ? `91${phone}` : phone;
    return `https://wa.me/${formatted}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}

export async function shareParchiImage(element: HTMLElement, billNumber: number): Promise<void> {
  const dataUrl = await toPng(element, { backgroundColor: '#FCF9F2', pixelRatio: 2 });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const file = new File([blob], `MeraParcha-${billNumber}.png`, { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({
      title: `MeraParcha #${billNumber}`,
      files: [file],
    });
    return;
  }

  // Fallback: trigger PNG download
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `MeraParcha-${billNumber}.png`;
  a.click();
}
