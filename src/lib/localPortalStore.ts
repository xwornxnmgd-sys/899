import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CATEGORIES,
  DEFAULT_PORTAL_SETTINGS,
  DEFAULT_RANKS,
  DEFAULT_UNITS,
} from '../data/defaults';
import type {
  Announcement,
  Inquiry,
  InquiryCategory,
  InquiryDraft,
  InquiryPriority,
  InquiryStatus,
  MilitaryRank,
  PortalSettings,
  UnitDivision,
} from '../types/portal';
import { generateId, type AdminPasscodeRecord, type AuthStateRecord } from './gameAuth';
import { cleanString, FIELD_LIMITS } from './validation';

const STORAGE_KEYS = {
  deviceId: 'rbx_rp_device_id_v1',
  auth: 'rbx_rp_auth_v1',
  adminPasscode: 'rbx_rp_admin_passcode_v1',
  settings: 'rbx_rp_settings_v1',
  ranks: 'rbx_rp_ranks_v1',
  units: 'rbx_rp_units_v1',
  categories: 'rbx_rp_categories_v1',
  announcements: 'rbx_rp_announcements_v1',
  inquiries: 'rbx_rp_inquiries_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('LocalStorage save failed:', err);
  }
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(STORAGE_KEYS.deviceId);
    if (existing) return existing;
    const next = generateId('dev');
    window.localStorage.setItem(STORAGE_KEYS.deviceId, next);
    return next;
  } catch {
    return 'dev_session';
  }
}

export function loadAuthState(): AuthStateRecord {
  const deviceId = getOrCreateDeviceId();
  const saved = safeRead<Partial<AuthStateRecord>>(STORAGE_KEYS.auth, {});
  return {
    deviceId,
    accounts: Array.isArray(saved.accounts) ? saved.accounts : [],
    activeAccountId: typeof saved.activeAccountId === 'string' ? saved.activeAccountId : null,
  };
}

export function saveAuthState(state: AuthStateRecord): void {
  safeWrite(STORAGE_KEYS.auth, {
    deviceId: state.deviceId,
    accounts: state.accounts,
    activeAccountId: state.activeAccountId,
  });
}

export function loadAdminPasscode(): AdminPasscodeRecord | null {
  const saved = safeRead<Partial<AdminPasscodeRecord> | null>(STORAGE_KEYS.adminPasscode, null);
  if (!saved || typeof saved.salt !== 'string' || typeof saved.hash !== 'string') {
    return null;
  }
  return {
    salt: saved.salt,
    hash: saved.hash,
    updatedAt: typeof saved.updatedAt === 'string' ? saved.updatedAt : '',
  };
}

export function saveAdminPasscode(record: AdminPasscodeRecord | null): void {
  if (!record) {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.adminPasscode);
    } catch {
      // Ignore storage access errors
    }
    return;
  }
  safeWrite(STORAGE_KEYS.adminPasscode, record);
}

export interface LocalPortalSnapshot {
  settings: PortalSettings;
  ranks: MilitaryRank[];
  units: UnitDivision[];
  categories: InquiryCategory[];
  announcements: Announcement[];
  inquiries: Inquiry[];
}

export function loadPortalSnapshot(): LocalPortalSnapshot {
  const savedSettings = safeRead<Partial<PortalSettings> | null>(STORAGE_KEYS.settings, null);
  return {
    settings: savedSettings ? { ...DEFAULT_PORTAL_SETTINGS, ...savedSettings } : DEFAULT_PORTAL_SETTINGS,
    ranks: safeRead<MilitaryRank[]>(STORAGE_KEYS.ranks, DEFAULT_RANKS),
    units: safeRead<UnitDivision[]>(STORAGE_KEYS.units, DEFAULT_UNITS),
    categories: safeRead<InquiryCategory[]>(STORAGE_KEYS.categories, DEFAULT_CATEGORIES),
    announcements: safeRead<Announcement[]>(STORAGE_KEYS.announcements, DEFAULT_ANNOUNCEMENTS),
    inquiries: safeRead<Inquiry[]>(STORAGE_KEYS.inquiries, []),
  };
}

export function persistSettings(settings: PortalSettings): PortalSettings {
  const cleaned: PortalSettings = {
    ...settings,
    siteName: cleanString(settings.siteName, FIELD_LIMITS.siteName) || DEFAULT_PORTAL_SETTINGS.siteName,
    heroTitle: cleanString(settings.heroTitle, FIELD_LIMITS.heroTitle) || DEFAULT_PORTAL_SETTINGS.heroTitle,
    heroSubtitle: cleanString(settings.heroSubtitle, FIELD_LIMITS.heroSubtitle) || DEFAULT_PORTAL_SETTINGS.heroSubtitle,
    disclaimerText:
      cleanString(settings.disclaimerText, FIELD_LIMITS.disclaimerText) || DEFAULT_PORTAL_SETTINGS.disclaimerText,
    mapName: cleanString(settings.mapName, FIELD_LIMITS.mapName) || DEFAULT_PORTAL_SETTINGS.mapName,
    mapUrl: cleanString(settings.mapUrl, FIELD_LIMITS.mapUrl),
    discordUrl: cleanString(settings.discordUrl, FIELD_LIMITS.discordUrl),
    welcomeNotice: cleanString(settings.welcomeNotice, FIELD_LIMITS.welcomeNotice),
    contactFormTitle:
      cleanString(settings.contactFormTitle, FIELD_LIMITS.contactFormTitle) || DEFAULT_PORTAL_SETTINGS.contactFormTitle,
    contactFormDescription: cleanString(settings.contactFormDescription, FIELD_LIMITS.contactFormDescription),
    nameFieldLabel: cleanString(settings.nameFieldLabel, FIELD_LIMITS.fieldLabel) || 'ชื่อในระบบ',
    subjectFieldLabel: cleanString(settings.subjectFieldLabel, FIELD_LIMITS.fieldLabel) || 'ชื่อเรื่อง',
    detailsFieldLabel: cleanString(settings.detailsFieldLabel, FIELD_LIMITS.fieldLabel) || 'รายละเอียด',
    rankFieldLabel: cleanString(settings.rankFieldLabel, FIELD_LIMITS.fieldLabel) || 'ยศในเกม',
    unitFieldLabel: cleanString(settings.unitFieldLabel, FIELD_LIMITS.fieldLabel) || 'สังกัด / หน่วย',
    categoryFieldLabel: cleanString(settings.categoryFieldLabel, FIELD_LIMITS.fieldLabel) || 'ประเภทเรื่อง',
    footerNote: cleanString(settings.footerNote, FIELD_LIMITS.footerNote),
    updatedAt: new Date().toISOString(),
  };
  safeWrite(STORAGE_KEYS.settings, cleaned);
  return cleaned;
}

export function persistRanks(ranks: MilitaryRank[]): MilitaryRank[] {
  safeWrite(STORAGE_KEYS.ranks, ranks);
  return ranks;
}

export function persistUnits(units: UnitDivision[]): UnitDivision[] {
  safeWrite(STORAGE_KEYS.units, units);
  return units;
}

export function persistCategories(categories: InquiryCategory[]): InquiryCategory[] {
  safeWrite(STORAGE_KEYS.categories, categories);
  return categories;
}

export function persistAnnouncements(announcements: Announcement[]): Announcement[] {
  safeWrite(STORAGE_KEYS.announcements, announcements);
  return announcements;
}

export function persistInquiries(inquiries: Inquiry[]): Inquiry[] {
  safeWrite(STORAGE_KEYS.inquiries, inquiries);
  return inquiries;
}

export function resetCatalogToDefaults(): LocalPortalSnapshot {
  const currentInquiries = safeRead<Inquiry[]>(STORAGE_KEYS.inquiries, []);
  persistSettings(DEFAULT_PORTAL_SETTINGS);
  persistRanks(DEFAULT_RANKS);
  persistUnits(DEFAULT_UNITS);
  persistCategories(DEFAULT_CATEGORIES);
  persistAnnouncements(DEFAULT_ANNOUNCEMENTS);
  return {
    settings: DEFAULT_PORTAL_SETTINGS,
    ranks: DEFAULT_RANKS,
    units: DEFAULT_UNITS,
    categories: DEFAULT_CATEGORIES,
    announcements: DEFAULT_ANNOUNCEMENTS,
    inquiries: currentInquiries,
  };
}

export function buildInquiryRecord(
  accountId: string,
  draft: InquiryDraft,
  ranks: MilitaryRank[],
  units: UnitDivision[],
  categories: InquiryCategory[],
): Inquiry {
  const rank = ranks.find((r) => r.id === draft.rankId);
  const unit = units.find((u) => u.id === draft.unitId);
  const category = categories.find((c) => c.id === draft.categoryId);
  const now = new Date().toISOString();
  return {
    id: generateId('inq'),
    userId: accountId,
    playerName: cleanString(draft.playerName, FIELD_LIMITS.playerName),
    robloxName: cleanString(draft.robloxName, FIELD_LIMITS.robloxName),
    discordHandle: cleanString(draft.discordHandle, FIELD_LIMITS.discordHandle),
    rankId: rank?.id ?? '',
    rankName: rank?.name ?? '',
    unitId: unit?.id ?? '',
    unitName: unit?.name ?? '',
    categoryId: category?.id ?? '',
    categoryName: category?.name ?? '',
    subject: cleanString(draft.subject, FIELD_LIMITS.subject),
    details: cleanString(draft.details, FIELD_LIMITS.details),
    status: 'pending' as InquiryStatus,
    priority: 'normal' as InquiryPriority,
    adminReply: '',
    adminNote: '',
    createdAt: now,
    updatedAt: now,
  };
}
