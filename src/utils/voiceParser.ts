import type { ParchiItem, SavedItem } from '../types';
import { toHinglish } from './transliterate';

export interface VoiceParseOptions {
  transliterateToHinglish?: boolean;
}

const HINDI_NUMBERS: Record<string, number> = {
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'पाँच': 5,
  'छह': 6,
  'छः': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'ग्यारह': 11,
  'बारह': 12,
  'पंद्रह': 15,
  'बीस': 20,
  'पच्चीस': 25,
  'तीस': 30,
  'चालीस': 40,
  'पचास': 50,
  'साठ': 60,
  'सत्तर': 70,
  'अस्सी': 80,
  'नब्बे': 90,
  'सौ': 100,
  'ek': 1,
  'do': 2,
  'teen': 3,
  'char': 4,
  'paanch': 5,
  'panch': 5,
  'chhe': 6,
  'saat': 7,
  'aath': 8,
  'nau': 9,
  'das': 10,
  'bees': 20,
  'tees': 30,
  'chalis': 40,
  'pachas': 50,
  'saath': 60,
  'sattar': 70,
  'assi': 80,
  'nabbe': 90,
  'sau': 100,
};

const COLLOQUIAL_WEIGHTS: Array<{ pattern: RegExp; replacement: string }> = [
  { pattern: /डेढ़\s*(किलो|kg|लीटर|l)?/gi, replacement: '1.5kg' },
  { pattern: /सवा\s*(किलो|kg|लीटर|l)?/gi, replacement: '1.25kg' },
  { pattern: /आधा\s*(किलो|kg|लीटर|l)?/gi, replacement: '500g' },
  { pattern: /एक\s*पाव|पाव\s*भर|पाव/gi, replacement: '250g' },
  { pattern: /\b(aadha|adha)\s*(kilo|kg|liter|litre|l)?\b/gi, replacement: '500g' },
  { pattern: /\b(dedh)\s*(kilo|kg|liter|litre|l)?\b/gi, replacement: '1.5kg' },
  { pattern: /\bpav\b/gi, replacement: '250g' },
];

const UNIT_PATTERN =
  /^(किलो|किग्रा|kg|ग्राम|gm|g|लीटर|ली|ltr|l|ml|मिली|पैकेट|pkt|पीस|pcs|pc|दर्जन|बोतल|डिब्बा)$/i;

const UNIT_TO_ENGLISH: Record<string, string> = {
  'किलो': 'kg',
  'किग्रा': 'kg',
  'kg': 'kg',
  'ग्राम': 'g',
  'gm': 'g',
  'g': 'g',
  'लीटर': 'L',
  'ली': 'L',
  'ltr': 'L',
  'l': 'L',
  'मिली': 'ml',
  'ml': 'ml',
  'पैकेट': 'pkt',
  'pkt': 'pkt',
  'पीस': 'pcs',
  'pcs': 'pcs',
  'pc': 'pcs',
  'दर्जन': 'dz',
  'बोतल': 'btl',
  'डिब्बा': 'box',
};

function normalizeUnit(unit: string): string {
  return UNIT_TO_ENGLISH[unit.toLowerCase()] || unit;
}

const NOISE_WORDS = new Set([
  'रुपये',
  'रुपया',
  'रुपए',
  'rs',
  'rupees',
  'rupaye',
  'का',
  'की',
  'के',
  'वाला',
  'वाली',
  '₹',
]);

function normalizeHindiNumbers(input: string): string {
  // Convert Devanagari digits (०-९) to ASCII (0-9) and normalize Hindi punctuation (। ॥) to commas
  let text = input
    .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))
    .replace(/[।॥;!?]+/g, ', ');

  // Handle compound numbers like "एक सौ पचास" -> "150", "paanch sau" / "paanchsau" -> "500"
  text = text.replace(
    /\b(एक|दो|तीन|चार|पांच|पाँच|छह|सात|आठ|नौ|ek|do|teen|char|paanch|panch|chhe|saat|aath|nau)\s*सौ(\s+(दस|बीस|पच्चीस|तीस|चालीस|पचास|साठ|सत्तर|अस्सी|नब्बे))?/gi,
    (_m, hundreds, _rest, tens) => {
      const h = (HINDI_NUMBERS[hundreds.toLowerCase()] || 1) * 100;
      const t = tens ? HINDI_NUMBERS[tens.toLowerCase()] || 0 : 0;
      return String(h + t);
    }
  );
  text = text.replace(
    /\b(ek|do|teen|char|paanch|panch|chhe|saat|aath|nau)\s*sau(\s+(das|bees|tees|chalis|pachas|saath|sattar|assi|nabbe))?\b/gi,
    (_m, hundreds, _rest, tens) => {
      const h = (HINDI_NUMBERS[hundreds.toLowerCase()] || 1) * 100;
      const t = tens ? HINDI_NUMBERS[tens.toLowerCase()] || 0 : 0;
      return String(h + t);
    }
  );

  text = text.replace(/\b(डेढ़\s+सौ|dedh\s*sau)\b/gi, '150');

  for (const { pattern, replacement } of COLLOQUIAL_WEIGHTS) {
    text = text.replace(pattern, ` ${replacement} `);
  }

  // Convert standalone Hindi number words
  const tokens = text.split(/\s+/);
  const converted = tokens.map((tok) => {
    const lower = tok.toLowerCase();
    return HINDI_NUMBERS[lower] !== undefined ? String(HINDI_NUMBERS[lower]) : tok;
  });

  return converted.join(' ').replace(/\s+/g, ' ').trim();
}

function splitIntoChunks(normalized: string): string[] {
  // Split on commas, pipes, newlines, or Hindi/English conjunctions
  const primaryParts = normalized
    .split(/[,|\n]+|\s+(?:और|फिर|aur|and|plus)\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);

  // Also split if multiple "price-ended" items were spoken in one continuous breath without commas
  // e.g. "चीनी 1 किलो 68 चायपत्ती 250g 80 साबुन 40"
  const chunks: string[] = [];
  for (const part of primaryParts) {
    const words = part.split(/\s+/);
    let current: string[] = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const next = words[i + 1];
      current.push(w);

      // If current token is a standalone integer (not followed by a unit word) AND there are more non-noise words after it,
      // treat this number as the end-price of the current item!
      const isPureNumber = /^\d+$/.test(w);
      const nextIsUnit = next ? UNIT_PATTERN.test(next) : false;
      const hasMoreItemsAfter = i < words.length - 1 && !NOISE_WORDS.has((next || '').toLowerCase());

      if (isPureNumber && !nextIsUnit && hasMoreItemsAfter && current.length >= 2) {
        chunks.push(current.join(' '));
        current = [];
      }
    }
    if (current.length > 0) {
      chunks.push(current.join(' '));
    }
  }

  return chunks;
}

function parseChunk(chunk: string, savedItems: SavedItem[], options?: VoiceParseOptions): ParchiItem | null {
  const rawTokens = chunk
    .replace(/[₹।॥.,!?;:()]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t && !NOISE_WORDS.has(t.toLowerCase()));

  if (rawTokens.length === 0) return null;

  // Merge attached units like "250g", "1kg", "500ml", "1.5kg"
  const qtyParts: string[] = [];
  const nameParts: string[] = [];
  const standaloneNumbers: number[] = [];

  for (let i = 0; i < rawTokens.length; i++) {
    const tok = rawTokens[i];
    const next = rawTokens[i + 1];

    // Case 1: Combined number+unit token like "250g", "1kg", "1.5kg", "500ml"
    const attachedMatch = tok.match(/^(\d+(?:\.\d+)?)(kg|g|gm|l|ml|pcs|pc|pkt)$/i);
    if (attachedMatch) {
      const enUnit = normalizeUnit(attachedMatch[2]);
      const spacer = ['pkt', 'pcs'].includes(enUnit) ? ' ' : '';
      qtyParts.push(`${attachedMatch[1]}${spacer}${enUnit}`);
      continue;
    }

    // Case 2: Number followed by a unit word like "1 किलो", "250 ग्राम", "2 पैकेट"
    if (/^\d+(?:\.\d+)?$/.test(tok) && next && UNIT_PATTERN.test(next)) {
      const enUnit = normalizeUnit(next);
      const spacer = ['kg', 'g', 'L', 'ml'].includes(enUnit) ? '' : ' ';
      qtyParts.push(`${tok}${spacer}${enUnit}`);
      i++; // consume unit
      continue;
    }

    // Case 3: Pure standalone number
    if (/^\d+$/.test(tok)) {
      standaloneNumbers.push(parseInt(tok, 10));
      continue;
    }

    // Otherwise it's part of the item name
    nameParts.push(tok);
  }

  const rawItemName = nameParts.join(' ').trim();
  if (!rawItemName) return null;
  const itemName = options?.transliterateToHinglish ? toHinglish(rawItemName) : rawItemName;

  let total = 0;
  let qty = qtyParts.join(' ').trim() || '1';

  if (standaloneNumbers.length === 1) {
    // Standard item-first: "चीनी 1 किलो 68" or "साबुन 40"
    total = standaloneNumbers[0];
  } else if (standaloneNumbers.length >= 2) {
    // Quantity-first + price-last: "2 चीनी 90"
    if (qty === '1') {
      qty = String(standaloneNumbers[0]);
    }
    total = standaloneNumbers[standaloneNumbers.length - 1];
  } else {
    // No price spoken: look up last_rate in saved_items
    const match = savedItems.find((s) => s.name.toLowerCase() === itemName.toLowerCase());
    if (match) {
      total = match.last_rate;
      if (qty === '1' && match.default_qty) {
        qty = match.default_qty;
      }
    }
  }

  const numericQty = parseFloat(qty) || 1;
  const rate = total > 0 && numericQty > 0 && /^\d+$/.test(qty) ? Math.round(total / numericQty) : total;

  return {
    id: crypto.randomUUID(),
    name: itemName,
    qty,
    rate: Math.round(rate),
    total: Math.round(total),
  };
}

export function parseHindiVoiceTranscript(
  transcript: string,
  savedItems: SavedItem[] = [],
  options?: VoiceParseOptions
): ParchiItem[] {
  if (!transcript || !transcript.trim()) return [];
  const normalized = normalizeHindiNumbers(transcript);
  const chunks = splitIntoChunks(normalized);
  const items: ParchiItem[] = [];

  for (const chunk of chunks) {
    const parsed = parseChunk(chunk, savedItems, options);
    if (parsed) {
      items.push(parsed);
    }
  }

  return items;
}
