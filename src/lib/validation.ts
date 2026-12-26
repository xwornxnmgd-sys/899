import type {
  Announcement,
  Inquiry,
  InquiryDraft,
  InquiryStatus,
  MilitaryRank,
  PortalSettings,
  RankTier,
} from '../types/portal';

// Synchronized verbatim with firebase-blueprint.json maxLength limits
export const FIELD_LIMITS = {
  siteName: 60,
  heroTitle: 120,
  heroSubtitle: 280,
  disclaimerText: 240,
  mapName: 80,
  mapUrl: 240,
  discordUrl: 240,
  welcomeNotice: 300,
  contactFormTitle: 80,
  contactFormDescription: 240,
  fieldLabel: 60,
  footerNote: 200,
  rankName: 60,
  shortCode: 16,
  rankDescription: 240,
  permissionsNote: 160,
  unitName: 60,
  unitCode: 16,
  unitDescription: 240,
  leadTitle: 60,
  categoryName: 60,
  categoryDescription: 200,
  announcementTitle: 120,
  announcementBody: 1000,
  announcementTag: 40,
  authorName: 80,
  playerName: 60,
  robloxName: 60,
  discordHandle: 60,
  subject: 120,
  details: 2000,
  adminReply: 1500,
  adminNote: 600,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function cleanString(value: string | undefined | null, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

export function isValidUrlOrEmpty(raw: string | undefined): boolean {
  const value = (raw ?? '').trim();
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugifyDocId(prefix: string, raw: string): string {
  const safe = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  const stamp = Date.now().toString(36);
  const candidate = safe ? `${prefix}_${safe}_${stamp}` : `${prefix}_${stamp}`;
  return candidate.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
}

export type DraftErrors = Partial<Record<keyof InquiryDraft, string>>;

export function validateInquiryDraft(
  draft: InquiryDraft,
  settings: PortalSettings,
): DraftErrors {
  const errors: DraftErrors = {};
  const playerName = draft.playerName.trim();
  const robloxName = draft.robloxName.trim();
  const subject = draft.subject.trim();
  const details = draft.details.trim();
  const discordHandle = draft.discordHandle.trim();

  if (!playerName) {
    errors.playerName = `กรุณากรอก${settings.nameFieldLabel}`;
  } else if (playerName.length > FIELD_LIMITS.playerName) {
    errors.playerName = `ความยาวต้องไม่เกิน ${FIELD_LIMITS.playerName} ตัวอักษร`;
  }

  if (settings.requireRobloxName && !robloxName) {
    errors.robloxName = 'กรุณากรอกชื่อบัญชี Roblox ในเกม';
  } else if (robloxName.length > FIELD_LIMITS.robloxName) {
    errors.robloxName = `ความยาวต้องไม่เกิน ${FIELD_LIMITS.robloxName} ตัวอักษร`;
  }

  if (settings.showDiscordField && discordHandle.length > FIELD_LIMITS.discordHandle) {
    errors.discordHandle = `ความยาวต้องไม่เกิน ${FIELD_LIMITS.discordHandle} ตัวอักษร`;
  }

  if (!subject) {
    errors.subject = `กรุณากรอก${settings.subjectFieldLabel}`;
  } else if (subject.length > FIELD_LIMITS.subject) {
    errors.subject = `ความยาวต้องไม่เกิน ${FIELD_LIMITS.subject} ตัวอักษร`;
  }

  if (!details) {
    errors.details = `กรุณากรอก${settings.detailsFieldLabel}`;
  } else if (details.length < 6) {
    errors.details = 'ช่วยระบุรายละเอียดอีกนิด (อย่างน้อย 6 ตัวอักษร)';
  } else if (details.length > FIELD_LIMITS.details) {
    errors.details = `ความยาวต้องไม่เกิน ${FIELD_LIMITS.details} ตัวอักษร`;
  }

  return errors;
}

export function validateRankInput(input: {
  name: string;
  shortCode: string;
  sortOrder: number;
  description?: string;
  permissionsNote?: string;
}): string | null {
  if (!input.name.trim()) return 'กรุณากรอกชื่อยศ';
  if (input.name.trim().length > FIELD_LIMITS.rankName) return 'ชื่อยศยาวเกิน 60 ตัวอักษร';
  if (!input.shortCode.trim()) return 'กรุณากรอกรหัสย่อ เช่น PVT, SGT';
  if (input.shortCode.trim().length > FIELD_LIMITS.shortCode) return 'รหัสย่อยาวเกิน 16 ตัวอักษร';
  if (!Number.isInteger(input.sortOrder) || input.sortOrder < 0 || input.sortOrder > 1000) {
    return 'ลำดับยศต้องเป็นเลขจำนวนเต็มระหว่าง 0 ถึง 1000';
  }
  if ((input.description ?? '').length > FIELD_LIMITS.rankDescription) {
    return 'คำอธิบายยศยาวเกิน 240 ตัวอักษร';
  }
  if ((input.permissionsNote ?? '').length > FIELD_LIMITS.permissionsNote) {
    return 'รายละเอียดสิทธิ์ยาวเกิน 160 ตัวอักษร';
  }
  return null;
}

export function filterRanks(
  ranks: MilitaryRank[],
  queryText: string,
  tierFilter: RankTier | 'all',
  activeOnly = false,
): MilitaryRank[] {
  const q = queryText.trim().toLowerCase();
  return [...ranks]
    .filter((rank) => {
      if (activeOnly && !rank.isActive) return false;
      if (tierFilter !== 'all' && rank.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        rank.name.toLowerCase().includes(q) ||
        rank.shortCode.toLowerCase().includes(q) ||
        (rank.description ?? '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function filterInquiries(
  items: Inquiry[],
  queryText: string,
  statusFilter: InquiryStatus | 'all',
): Inquiry[] {
  const q = queryText.trim().toLowerCase();
  return items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (!q) return true;
    return (
      item.subject.toLowerCase().includes(q) ||
      item.playerName.toLowerCase().includes(q) ||
      (item.robloxName ?? '').toLowerCase().includes(q) ||
      (item.rankName ?? '').toLowerCase().includes(q) ||
      (item.unitName ?? '').toLowerCase().includes(q) ||
      (item.categoryName ?? '').toLowerCase().includes(q) ||
      item.details.toLowerCase().includes(q)
    );
  });
}

export function sortAnnouncements(items: Announcement[]): Announcement[] {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tB - tA;
  });
}

export function computeInquiryStats(items: Inquiry[]): {
  total: number;
  pending: number;
  reviewing: number;
  resolved: number;
  rejected: number;
} {
  return items.reduce(
    (acc, item) => {
      acc.total += 1;
      acc[item.status] += 1;
      return acc;
    },
    { total: 0, pending: 0, reviewing: 0, resolved: 0, rejected: 0 },
  );
}

export function formatThaiDate(value: Date | string | null | undefined): string {
  if (!value) return 'เมื่อสักครู่';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'เมื่อสักครู่';
  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
