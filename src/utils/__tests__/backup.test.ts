import { describe, expect, it } from 'vitest';
import { validateBackupPayload } from '../backup';

describe('validateBackupPayload', () => {
  it('accepts a valid MeraParcha v1 backup object', () => {
    const valid = {
      version: 1,
      exported_at: '2026-12-31T00:00:00.000Z',
      shop: {
        id: 's1',
        shop_code: 'MP-4829',
        shop_name: 'Gupta General Store',
      },
      parchis: [],
      saved_items: [],
    };
    expect(validateBackupPayload(valid)).toBe(true);
  });

  it('rejects malformed or wrong-version payloads', () => {
    expect(validateBackupPayload(null)).toBe(false);
    expect(validateBackupPayload({ version: 2 })).toBe(false);
    expect(validateBackupPayload({ version: 1, shop: {}, parchis: [] })).toBe(false);
  });
});
