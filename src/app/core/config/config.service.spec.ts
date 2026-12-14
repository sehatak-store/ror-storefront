import { ConfigService } from './config.service';

describe('ConfigService', () => {
  const config = new ConfigService();

  describe('activeAnnouncements', () => {
    it('keeps only offers inside their date window', () => {
      const ids = config
        .activeAnnouncements(new Date('2026-12-14T12:00:00+02:00'))
        .map((a) => a.id);
      expect(ids).toEqual(['roast-2026', 'b2b-2026', 'box-20-2026', 'shipping-2026']);
    });

    it('never returns the expired spring offer', () => {
      const ids = config
        .activeAnnouncements(new Date('2026-07-01T00:00:00+02:00'))
        .map((a) => a.id);
      expect(ids).not.toContain('spring-expired');
    });

    it('sorts by priority, highest first', () => {
      const priorities = config
        .activeAnnouncements(new Date('2026-12-14T12:00:00+02:00'))
        .map((a) => a.priority);
      expect(priorities).toEqual([...priorities].sort((a, b) => b - a));
    });

    it('returns nothing before any campaign starts', () => {
      expect(config.activeAnnouncements(new Date('2025-01-01T00:00:00Z'))).toEqual([]);
    });
  });

  describe('primaryAnnouncement', () => {
    it('returns the highest-priority active offer', () => {
      expect(config.primaryAnnouncement(new Date('2026-12-14T12:00:00+02:00'))?.id).toBe(
        'roast-2026',
      );
    });

    it('returns null when nothing is running', () => {
      expect(config.primaryAnnouncement(new Date('2030-01-01T00:00:00Z'))).toBeNull();
    });
  });

  describe('localized', () => {
    it('selects the string for the active locale', () => {
      const { tagline } = config.site;
      expect(config.localized(tagline, 'ar')).toBe(tagline.ar);
      expect(config.localized(tagline, 'fr')).toBe(tagline.fr);
    });
  });
});
