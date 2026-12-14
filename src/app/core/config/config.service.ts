import { Injectable } from '@angular/core';
import type { Lang } from '../i18n/languages';
import { SITE_CONFIG } from './site.config';
import type { Announcement, LocalizedText, SiteConfig } from './site-config.model';

/** Read-only content facade. Swappable for ContentApi once the .NET API lands. */
@Injectable({ providedIn: 'root' })
export class ConfigService {
  readonly site: SiteConfig = SITE_CONFIG;

  localized(text: LocalizedText, lang: Lang): string {
    return text[lang];
  }

  /** Active announcements, newest priority first. Expired offers never render. */
  activeAnnouncements(now: Date = new Date()): readonly Announcement[] {
    const time = now.getTime();
    const active = this.site.announcements.filter((item) => {
      const start = Date.parse(item.startAt);
      const end = Date.parse(item.endAt);
      return Number.isFinite(start) && Number.isFinite(end) && time >= start && time <= end;
    });
    return [...active].sort((a, b) => b.priority - a.priority);
  }

  primaryAnnouncement(now: Date = new Date()): Announcement | null {
    return this.activeAnnouncements(now)[0] ?? null;
  }
}
