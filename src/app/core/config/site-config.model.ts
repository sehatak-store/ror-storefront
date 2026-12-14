import type { Lang } from '../i18n/languages';
import type { IconName } from './icon-name';

export type LocalizedText = Readonly<Record<Lang, string>>;

export interface NavItem {
  readonly labelKey: string;
  readonly path: string;
  readonly icon: IconName;
}

export interface FooterLink {
  readonly labelKey: string;
  readonly path: string;
}

export interface FooterGroup {
  readonly titleKey: string;
  readonly links: readonly FooterLink[];
}

export interface SocialLink {
  readonly label: string;
  readonly href: string;
  readonly icon: IconName;
}

export interface Announcement {
  readonly id: string;
  readonly text: LocalizedText;
  readonly href?: string;
  readonly startAt: string;
  readonly endAt: string;
  /** Higher wins the announcement bar; all active items feed the ticker. */
  readonly priority: number;
}

export interface FeaturedBean {
  readonly slug: string;
  readonly name: LocalizedText;
  readonly notes: LocalizedText;
  readonly priceEgp: number;
  readonly image: string;
}

export interface ContactInfo {
  readonly phoneDisplay: string;
  readonly phoneHref: string;
  readonly whatsappHref: string;
  readonly email: string;
  readonly address: LocalizedText;
  readonly hours: LocalizedText;
}

export interface SiteConfig {
  readonly brandName: string;
  readonly legalName: string;
  readonly tagline: LocalizedText;
  readonly description: LocalizedText;
  readonly contact: ContactInfo;
  readonly socials: readonly SocialLink[];
  readonly nav: readonly NavItem[];
  readonly bottomNav: readonly NavItem[];
  readonly footerGroups: readonly FooterGroup[];
  readonly announcements: readonly Announcement[];
  readonly featured: FeaturedBean;
  readonly defaultOgImage: string;
  readonly policies: readonly FooterLink[];
}
