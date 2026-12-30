import { DEFAULT_SITE_DATA } from './defaultContent';
import type { SiteData } from './types';

const STORAGE_KEY = 'rj_graphic_designs_site_v12';

export function loadSiteData(): SiteData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_DATA;
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    return {
      ...DEFAULT_SITE_DATA,
      ...parsed,
      hero: { ...DEFAULT_SITE_DATA.hero, ...(parsed.hero || {}) },
      about: { ...DEFAULT_SITE_DATA.about, ...(parsed.about || {}) },
      contact: { ...DEFAULT_SITE_DATA.contact, ...(parsed.contact || {}) },
      theme: { ...DEFAULT_SITE_DATA.theme, ...(parsed.theme || {}) },
      visibility: { ...DEFAULT_SITE_DATA.visibility, ...(parsed.visibility || {}) },
      stats: Array.isArray(parsed.stats) ? parsed.stats : DEFAULT_SITE_DATA.stats,
      logoUrl: parsed.logoUrl || DEFAULT_SITE_DATA.logoUrl,
      projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_SITE_DATA.projects,
      services: Array.isArray(parsed.services) ? parsed.services : DEFAULT_SITE_DATA.services,
      pricingPlans: Array.isArray(parsed.pricingPlans)
        ? parsed.pricingPlans
        : DEFAULT_SITE_DATA.pricingPlans,
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : DEFAULT_SITE_DATA.testimonials,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : DEFAULT_SITE_DATA.inquiries,
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function saveSiteData(data: SiteData): { ok: boolean; error?: string } {
  try {
    const stamped: SiteData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage limit reached. Try using smaller images or image links.',
    };
  }
}

export function resetSiteData(): SiteData {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
  return DEFAULT_SITE_DATA;
}

export function exportSiteDataJson(data: SiteData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rj-graphic-designs-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importSiteDataJson(file: File): Promise<SiteData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<SiteData>;
        if (!parsed.brandName || !parsed.contact) {
          reject(new Error('This file does not appear to be a valid RJ Graphic Designs backup.'));
          return;
        }
        const merged: SiteData = {
          ...DEFAULT_SITE_DATA,
          ...parsed,
          hero: { ...DEFAULT_SITE_DATA.hero, ...(parsed.hero || {}) },
          about: { ...DEFAULT_SITE_DATA.about, ...(parsed.about || {}) },
          contact: { ...DEFAULT_SITE_DATA.contact, ...(parsed.contact || {}) },
          theme: { ...DEFAULT_SITE_DATA.theme, ...(parsed.theme || {}) },
          visibility: { ...DEFAULT_SITE_DATA.visibility, ...(parsed.visibility || {}) },
          updatedAt: new Date().toISOString(),
        };
        resolve(merged);
      } catch {
        reject(new Error('Could not parse backup JSON file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsText(file);
  });
}

export function normalizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function getWhatsAppUrl(rawNumber: string, message?: string): string {
  const digits = normalizeDigits(rawNumber);
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  const base = `https://wa.me/${withCountry}`;
  if (message && message.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(message.trim())}`;
  }
  return base;
}

export function getInstagramUrl(handle: string): string {
  const cleaned = handle.trim().replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
  return `https://www.instagram.com/${cleaned}/`;
}

export function getMailtoUrl(email: string, subject?: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const qs = params.toString();
  return `mailto:${email.trim()}${qs ? `?${qs}` : ''}`;
}

export function getTelUrl(rawNumber: string): string {
  const digits = normalizeDigits(rawNumber);
  return `tel:${digits.length === 10 ? `+91${digits}` : `+${digits}`}`;
}

export function formatPinHash(pin: string): string {
  // Simple non-cryptographic local lock encoding (since this is client-only localStorage mode)
  let hash = 5381;
  const text = `rj-studio:${pin.trim()}`;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 33) ^ text.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

export function compressImageFile(file: File, maxDimension = 1200, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not process that image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read that image file.'));
    reader.readAsDataURL(file);
  });
}

export function applyThemeCssVars(theme: SiteData['theme']): void {
  const root = document.documentElement;
  root.style.setProperty('--rj-pink', theme.pinkHex);
  root.style.setProperty('--rj-pink-hover', theme.pinkHoverHex);
  root.style.setProperty('--rj-gold', theme.goldHex);
  root.style.setProperty('--rj-gold-bright', theme.goldBrightHex);
  root.style.setProperty('--rj-canvas', theme.canvasHex);
  root.style.setProperty('--rj-surface-soft', theme.surfaceSoftHex);
  root.style.setProperty('--rj-deep', theme.deepHex);
  if (theme.fontMode === 'clean-modern') {
    root.style.setProperty('--rj-font-display', '"Plus Jakarta Sans", system-ui, sans-serif');
  } else {
    root.style.setProperty('--rj-font-display', '"Playfair Display", Georgia, serif');
  }
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
