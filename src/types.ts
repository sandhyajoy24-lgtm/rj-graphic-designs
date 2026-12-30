export type ProjectVisualKind =
  | 'image'
  | 'video'
  | 'social-grid'
  | 'editorial-card';

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  client: string;
  year: string;
  summary: string;
  deliverables: string;
  imageUrl: string;
  videoUrl?: string;
  visualKind: ProjectVisualKind;
  externalUrl?: string;
  featured?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  shortTag: string;
  description: string;
  startingPrice: string;
  turnaround: string;
  highlights: string[];
}

export interface PricingItem {
  id: string;
  service: string;
  price: string;
  unit: string;
  turnaround: string;
  summary: string;
  featured?: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  business: string;
  quote: string;
  service: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
}

export interface ContactInfo {
  ownerName: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagramHandle: string;
  location: string;
  hours: string;
  domainDisplay: string;
}

export interface HeroContent {
  kicker: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  imageUrl: string;
  caption: string;
}

export interface AboutContent {
  heading: string;
  lead: string;
  story: string;
  signatureRole: string;
  portraitUrl: string;
  processSteps: {
    id: string;
    title: string;
    description: string;
  }[];
}

export interface ThemeConfig {
  presetId: string;
  pinkHex: string;
  pinkHoverHex: string;
  goldHex: string;
  goldBrightHex: string;
  canvasHex: string;
  surfaceSoftHex: string;
  deepHex: string;
  fontMode: 'serif-editorial' | 'clean-modern';
}

export interface SectionVisibility {
  showStats: boolean;
  showMarquee: boolean;
  showWork: boolean;
  showServices: boolean;
  showPricing: boolean;
  showAbout: boolean;
  showReviews: boolean;
  showContact: boolean;
  showFloatingWhatsApp: boolean;
}

export type InquiryStatus = 'new' | 'replied' | 'archived';

export interface InquiryItem {
  id: string;
  name: string;
  contact: string;
  service: string;
  budget: string;
  message: string;
  createdAt: string;
  status: InquiryStatus;
}

export interface SiteData {
  brandName: string;
  tagline: string;
  logoUrl: string;
  hero: HeroContent;
  stats: StatItem[];
  projects: ProjectItem[];
  services: ServiceItem[];
  pricingPlans: PricingItem[];
  about: AboutContent;
  testimonials: TestimonialItem[];
  contact: ContactInfo;
  footerNote: string;
  theme: ThemeConfig;
  visibility: SectionVisibility;
  inquiries: InquiryItem[];
  adminPinHash: string;
  updatedAt: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  config: Omit<ThemeConfig, 'fontMode'>;
}
