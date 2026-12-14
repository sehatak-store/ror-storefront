import { FormatService } from './format.service';

describe('FormatService', () => {
  const format = new FormatService();
  const egyptianDigits = /[\u0660-\u0669\u06f0-\u06f9]/;

  describe('money', () => {
    it('renders EGP amounts with Latin digits in Arabic', () => {
      const ar = format.money(600, 'ar');
      expect(ar).toContain('600');
      expect(ar).not.toMatch(egyptianDigits);
    });

    it('drops fraction digits for prices', () => {
      expect(format.money(1234.56, 'en')).not.toContain('.56');
    });

    it('uses the requested locale grouping', () => {
      expect(format.money(1500, 'en')).toContain('1,500');
    });
  });

  describe('number', () => {
    it('groups thousands per locale', () => {
      expect(format.number(1234, 'en')).toBe('1,234');
      expect(format.number(1234, 'fr').replace(/[\s\u00a0\u202f]/g, '')).toBe('1234');
    });

    it('keeps Latin digits for Arabic', () => {
      expect(format.number(1234, 'ar')).not.toMatch(egyptianDigits);
    });
  });

  describe('date', () => {
    it('formats long dates in Cairo time', () => {
      const value = new Date('2026-12-13T10:00:00Z');
      expect(format.date(value, 'en')).toBe('13 December 2026');
      expect(format.date('2026-12-13T10:00:00Z', 'en')).toBe('13 December 2026');
    });

    it('localises the month name but keeps Latin digits in Arabic', () => {
      const ar = format.date('2026-12-13T10:00:00Z', 'ar');
      expect(ar).toContain('ديسمبر');
      expect(ar).toContain('2026');
      expect(ar).not.toMatch(egyptianDigits);
    });
  });
});
