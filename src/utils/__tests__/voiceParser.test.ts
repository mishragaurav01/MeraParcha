import { describe, expect, it } from 'vitest';
import type { SavedItem } from '../../types';
import { parseHindiVoiceTranscript } from '../voiceParser';

const mockSaved: SavedItem[] = [
  {
    id: '1',
    shop_code: 'MP-1234',
    name: 'मैगी',
    default_qty: '1 पैकेट',
    last_rate: 14,
    usage_count: 5,
    updated_at: '2026-01-01T00:00:00.000Z',
  },
];

describe('parseHindiVoiceTranscript', () => {
  it('parses item-first Hindi speech with weights and prices', () => {
    const items = parseHindiVoiceTranscript('चीनी 1 किलो 68, चायपत्ती 250 ग्राम 80, साबुन 40');
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ name: 'चीनी', qty: '1kg', total: 68 });
    expect(items[1]).toMatchObject({ name: 'चायपत्ती', qty: '250g', total: 80 });
    expect(items[2]).toMatchObject({ name: 'साबुन', qty: '1', total: 40 });
  });

  it('parses colloquial weights and Hindi number words', () => {
    const items = parseHindiVoiceTranscript('आधा किलो दाल सत्तर रुपये और दो पैकेट बिस्कुट बीस');
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ name: 'दाल', qty: '500g', total: 70 });
    expect(items[1]).toMatchObject({ name: 'बिस्कुट', qty: '2 pkt', total: 20 });
  });

  it('parses continuous speech without commas', () => {
    const items = parseHindiVoiceTranscript('चीनी 1kg 68 चायपत्ती 250g 80 साबुन 40');
    expect(items).toHaveLength(3);
    expect(items.reduce((s, i) => s + i.total, 0)).toBe(188);
  });

  it('supports quantity-first speech like "2 चीनी 90"', () => {
    const items = parseHindiVoiceTranscript('2 चीनी 90');
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ name: 'चीनी', qty: '2', total: 90, rate: 45 });
  });

  it('falls back to saved_items last_rate when price is omitted', () => {
    const items = parseHindiVoiceTranscript('मैगी', mockSaved);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ name: 'मैगी', qty: '1 पैकेट', total: 14 });
  });

  it('handles Devanagari danda (।) attached to prices from Google hi-IN speech recognition', () => {
    const items = parseHindiVoiceTranscript('चीनी 5 किलो 600। आटा 10 किलो 800।');
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ name: 'चीनी', qty: '5kg', total: 600 });
    expect(items[1]).toMatchObject({ name: 'आटा', qty: '10kg', total: 800 });
  });

  it('parses Hinglish colloquial weights and compound hundreds like badam adha kilo paanchsau', () => {
    const items = parseHindiVoiceTranscript('badam adha kilo paanchsau');
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ name: 'badam', qty: '500g', total: 500 });
  });

  it('transliterates Hindi voice items to Hinglish when app language is English', () => {
    const items = parseHindiVoiceTranscript('चीनी 1 किलो 68, बादाम आधा किलो 500, पोहा 40', [], {
      transliterateToHinglish: true,
    });
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ name: 'Cheeni', qty: '1kg', total: 68 });
    expect(items[1]).toMatchObject({ name: 'Badam', qty: '500g', total: 500 });
    expect(items[2]).toMatchObject({ name: 'Poha', qty: '1', total: 40 });
  });

  it('maps Indian FMCG brands and English loanwords accurately instead of phonetic Hinglish', () => {
    const items = parseHindiVoiceTranscript('फॉर्च्यून रिफाइंड 1 लीटर 150, आशीर्वाद आटा 5 किलो 210', [], {
      transliterateToHinglish: true,
    });
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ name: 'Fortune Refined', qty: '1L', total: 150 });
    expect(items[1]).toMatchObject({ name: 'Aashirvaad Aata', qty: '5kg', total: 210 });
  });
});
