export type AccentTheme = 'olive' | 'navy' | 'sand' | 'crimson';

export type RankTier = 'enlisted' | 'nco' | 'officer' | 'command';

export type BadgeStyle = 'chevron' | 'stripe' | 'bar' | 'star' | 'shield';

export type InquiryStatus = 'pending' | 'reviewing' | 'resolved' | 'rejected';

export type InquiryPriority = 'low' | 'normal' | 'high';

export type ActiveView = 'home' | 'my-inquiries' | 'ranks' | 'announcements' | 'admin';

export interface PortalSettings {
  siteName: string;
  heroTitle: string;
  heroSubtitle: string;
  disclaimerText: string;
  mapName: string;
  mapUrl?: string;
  discordUrl?: string;
  welcomeNotice?: string;
  contactFormTitle: string;
  contactFormDescription?: string;
  nameFieldLabel: string;
  subjectFieldLabel: string;
  detailsFieldLabel: string;
  rankFieldLabel: string;
  unitFieldLabel: string;
  categoryFieldLabel: string;
  showRankField: boolean;
  showUnitField: boolean;
  showCategoryField: boolean;
  showDiscordField: boolean;
  requireRobloxName: boolean;
  allowNewInquiries: boolean;
  accentTheme: AccentTheme;
  footerNote?: string;
  updatedAt?: Date | string | null;
  updatedBy?: string;
}

export interface MilitaryRank {
  id: string;
  name: string;
  shortCode: string;
  tier: RankTier;
  sortOrder: number;
  badgeStyle: BadgeStyle;
  description?: string;
  permissionsNote?: string;
  isActive: boolean;
  updatedAt?: Date | string | null;
}

export interface UnitDivision {
  id: string;
  name: string;
  code: string;
  description?: string;
  leadTitle?: string;
  sortOrder: number;
  isActive: boolean;
  updatedAt?: Date | string | null;
}

export interface InquiryCategory {
  id: string;
  name: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  updatedAt?: Date | string | null;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  tag: string;
  pinned: boolean;
  authorName: string;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
}

export interface Inquiry {
  id: string;
  userId: string;
  playerName: string;
  robloxName?: string;
  discordHandle?: string;
  rankId?: string;
  rankName?: string;
  unitId?: string;
  unitName?: string;
  categoryId?: string;
  categoryName?: string;
  subject: string;
  details: string;
  status: InquiryStatus;
  priority: InquiryPriority;
  adminReply?: string;
  adminNote?: string;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
}

export interface AdminMember {
  uid: string;
  displayName: string;
  roleLabel: string;
  addedBy: string;
  createdAt?: Date | string | null;
}

export interface InquiryDraft {
  playerName: string;
  robloxName: string;
  discordHandle: string;
  rankId: string;
  unitId: string;
  categoryId: string;
  subject: string;
  details: string;
}
