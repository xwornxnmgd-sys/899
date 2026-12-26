import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_CATEGORIES,
  DEFAULT_PORTAL_SETTINGS,
  DEFAULT_RANKS,
  DEFAULT_UNITS,
} from '../data/defaults';
import type {
  AdminMember,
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
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { cleanString, FIELD_LIMITS, slugifyDocId } from './validation';

function toDate(value: unknown): Date | string | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'string') return value;
  return null;
}

export async function checkIsAdmin(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (emailVerified && email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export interface PublicPortalData {
  settings: PortalSettings;
  ranks: MilitaryRank[];
  units: UnitDivision[];
  categories: InquiryCategory[];
  announcements: Announcement[];
  hasCloudSettings: boolean;
}

export async function fetchPublicPortalData(): Promise<PublicPortalData> {
  let settings: PortalSettings = DEFAULT_PORTAL_SETTINGS;
  let hasCloudSettings = false;
  let ranks: MilitaryRank[] = DEFAULT_RANKS;
  let units: UnitDivision[] = DEFAULT_UNITS;
  let categories: InquiryCategory[] = DEFAULT_CATEGORIES;
  let announcements: Announcement[] = DEFAULT_ANNOUNCEMENTS;

  try {
    const settingsSnap = await getDoc(doc(db, 'settings', 'portal'));
    if (settingsSnap.exists()) {
      const data = settingsSnap.data() as PortalSettings;
      settings = { ...DEFAULT_PORTAL_SETTINGS, ...data, updatedAt: toDate(data.updatedAt) };
      hasCloudSettings = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'settings/portal');
  }

  try {
    const rankSnap = await getDocs(query(collection(db, 'ranks'), orderBy('sortOrder', 'asc'), limit(100)));
    if (!rankSnap.empty) {
      ranks = rankSnap.docs.map((d) => {
        const data = d.data() as Omit<MilitaryRank, 'id'>;
        return { id: d.id, ...data, updatedAt: toDate(data.updatedAt) };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'ranks');
  }

  try {
    const unitSnap = await getDocs(query(collection(db, 'units'), orderBy('sortOrder', 'asc'), limit(50)));
    if (!unitSnap.empty) {
      units = unitSnap.docs.map((d) => {
        const data = d.data() as Omit<UnitDivision, 'id'>;
        return { id: d.id, ...data, updatedAt: toDate(data.updatedAt) };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'units');
  }

  try {
    const catSnap = await getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(50)));
    if (!catSnap.empty) {
      categories = catSnap.docs.map((d) => {
        const data = d.data() as Omit<InquiryCategory, 'id'>;
        return { id: d.id, ...data, updatedAt: toDate(data.updatedAt) };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'categories');
  }

  try {
    const annSnap = await getDocs(query(collection(db, 'announcements'), limit(50)));
    if (!annSnap.empty) {
      announcements = annSnap.docs.map((d) => {
        const data = d.data() as Omit<Announcement, 'id'>;
        return {
          id: d.id,
          ...data,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'announcements');
  }

  return { settings, ranks, units, categories, announcements, hasCloudSettings };
}

export async function savePortalSettings(settings: PortalSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('กรุณาเข้าสู่ระบบก่อนบันทึกการตั้งค่า');
  const path = 'settings/portal';
  const payload = {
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
    showRankField: Boolean(settings.showRankField),
    showUnitField: Boolean(settings.showUnitField),
    showCategoryField: Boolean(settings.showCategoryField),
    showDiscordField: Boolean(settings.showDiscordField),
    requireRobloxName: Boolean(settings.requireRobloxName),
    allowNewInquiries: Boolean(settings.allowNewInquiries),
    accentTheme: settings.accentTheme,
    footerNote: cleanString(settings.footerNote, FIELD_LIMITS.footerNote),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
  try {
    await setDoc(doc(db, 'settings', 'portal'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function initializeDefaultCatalog(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('กรุณาเข้าสู่ระบบแอดมินก่อน');
  const batch = writeBatch(db);
  batch.set(doc(db, 'settings', 'portal'), {
    siteName: DEFAULT_PORTAL_SETTINGS.siteName,
    heroTitle: DEFAULT_PORTAL_SETTINGS.heroTitle,
    heroSubtitle: DEFAULT_PORTAL_SETTINGS.heroSubtitle,
    disclaimerText: DEFAULT_PORTAL_SETTINGS.disclaimerText,
    mapName: DEFAULT_PORTAL_SETTINGS.mapName,
    mapUrl: '',
    discordUrl: '',
    welcomeNotice: DEFAULT_PORTAL_SETTINGS.welcomeNotice ?? '',
    contactFormTitle: DEFAULT_PORTAL_SETTINGS.contactFormTitle,
    contactFormDescription: DEFAULT_PORTAL_SETTINGS.contactFormDescription ?? '',
    nameFieldLabel: DEFAULT_PORTAL_SETTINGS.nameFieldLabel,
    subjectFieldLabel: DEFAULT_PORTAL_SETTINGS.subjectFieldLabel,
    detailsFieldLabel: DEFAULT_PORTAL_SETTINGS.detailsFieldLabel,
    rankFieldLabel: DEFAULT_PORTAL_SETTINGS.rankFieldLabel,
    unitFieldLabel: DEFAULT_PORTAL_SETTINGS.unitFieldLabel,
    categoryFieldLabel: DEFAULT_PORTAL_SETTINGS.categoryFieldLabel,
    showRankField: true,
    showUnitField: true,
    showCategoryField: true,
    showDiscordField: true,
    requireRobloxName: true,
    allowNewInquiries: true,
    accentTheme: 'olive',
    footerNote: DEFAULT_PORTAL_SETTINGS.footerNote ?? '',
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });
  for (const r of DEFAULT_RANKS) {
    batch.set(doc(db, 'ranks', r.id), {
      name: r.name,
      shortCode: r.shortCode,
      tier: r.tier,
      sortOrder: r.sortOrder,
      badgeStyle: r.badgeStyle,
      description: r.description ?? '',
      permissionsNote: r.permissionsNote ?? '',
      isActive: r.isActive,
      updatedAt: serverTimestamp(),
    });
  }
  for (const u of DEFAULT_UNITS) {
    batch.set(doc(db, 'units', u.id), {
      name: u.name,
      code: u.code,
      description: u.description ?? '',
      leadTitle: u.leadTitle ?? '',
      sortOrder: u.sortOrder,
      isActive: u.isActive,
      updatedAt: serverTimestamp(),
    });
  }
  for (const c of DEFAULT_CATEGORIES) {
    batch.set(doc(db, 'categories', c.id), {
      name: c.name,
      description: c.description ?? '',
      sortOrder: c.sortOrder,
      isActive: c.isActive,
      updatedAt: serverTimestamp(),
    });
  }
  for (const a of DEFAULT_ANNOUNCEMENTS) {
    batch.set(doc(db, 'announcements', a.id), {
      title: a.title,
      body: a.body,
      tag: a.tag,
      pinned: a.pinned,
      authorName: a.authorName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch_init_defaults');
  }
}

export async function saveRank(rank: Omit<MilitaryRank, 'id'> & { id?: string }): Promise<string> {
  const id = rank.id || slugifyDocId('rank', rank.shortCode);
  const path = `ranks/${id}`;
  const payload = {
    name: cleanString(rank.name, FIELD_LIMITS.rankName),
    shortCode: cleanString(rank.shortCode, FIELD_LIMITS.shortCode).toUpperCase(),
    tier: rank.tier,
    sortOrder: Math.max(0, Math.min(1000, Math.round(rank.sortOrder))),
    badgeStyle: rank.badgeStyle,
    description: cleanString(rank.description, FIELD_LIMITS.rankDescription),
    permissionsNote: cleanString(rank.permissionsNote, FIELD_LIMITS.permissionsNote),
    isActive: Boolean(rank.isActive),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'ranks', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteRank(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'ranks', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `ranks/${id}`);
  }
}

export async function saveUnit(unit: Omit<UnitDivision, 'id'> & { id?: string }): Promise<string> {
  const id = unit.id || slugifyDocId('unit', unit.code);
  const payload = {
    name: cleanString(unit.name, FIELD_LIMITS.unitName),
    code: cleanString(unit.code, FIELD_LIMITS.unitCode).toUpperCase(),
    description: cleanString(unit.description, FIELD_LIMITS.unitDescription),
    leadTitle: cleanString(unit.leadTitle, FIELD_LIMITS.leadTitle),
    sortOrder: Math.max(0, Math.min(1000, Math.round(unit.sortOrder))),
    isActive: Boolean(unit.isActive),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'units', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `units/${id}`);
  }
}

export async function deleteUnit(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'units', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `units/${id}`);
  }
}

export async function saveCategory(cat: Omit<InquiryCategory, 'id'> & { id?: string }): Promise<string> {
  const id = cat.id || slugifyDocId('cat', cat.name);
  const payload = {
    name: cleanString(cat.name, FIELD_LIMITS.categoryName),
    description: cleanString(cat.description, FIELD_LIMITS.categoryDescription),
    sortOrder: Math.max(0, Math.min(1000, Math.round(cat.sortOrder))),
    isActive: Boolean(cat.isActive),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'categories', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `categories/${id}`);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
  }
}

export async function saveAnnouncement(
  ann: Omit<Announcement, 'id'> & { id?: string },
): Promise<string> {
  const id = ann.id || slugifyDocId('ann', ann.tag);
  const ref = doc(db, 'announcements', id);
  try {
    if (ann.id) {
      await updateDoc(ref, {
        title: cleanString(ann.title, FIELD_LIMITS.announcementTitle),
        body: cleanString(ann.body, FIELD_LIMITS.announcementBody),
        tag: cleanString(ann.tag, FIELD_LIMITS.announcementTag) || 'แจ้งเพื่อทราบ',
        pinned: Boolean(ann.pinned),
        authorName: cleanString(ann.authorName, FIELD_LIMITS.authorName) || 'แอดมิน',
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        title: cleanString(ann.title, FIELD_LIMITS.announcementTitle),
        body: cleanString(ann.body, FIELD_LIMITS.announcementBody),
        tag: cleanString(ann.tag, FIELD_LIMITS.announcementTag) || 'แจ้งเพื่อทราบ',
        pinned: Boolean(ann.pinned),
        authorName: cleanString(ann.authorName, FIELD_LIMITS.authorName) || 'แอดมิน',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `announcements/${id}`);
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
  }
}

export async function createInquiry(
  draft: InquiryDraft,
  ranks: MilitaryRank[],
  units: UnitDivision[],
  categories: InquiryCategory[],
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('กรุณาเข้าสู่ระบบก่อนส่งเรื่อง');
  const id = slugifyDocId('inq', 'msg');
  const rank = ranks.find((r) => r.id === draft.rankId);
  const unit = units.find((u) => u.id === draft.unitId);
  const category = categories.find((c) => c.id === draft.categoryId);
  const payload = {
    userId: uid,
    playerName: cleanString(draft.playerName, FIELD_LIMITS.playerName),
    robloxName: cleanString(draft.robloxName, FIELD_LIMITS.robloxName),
    discordHandle: cleanString(draft.discordHandle, FIELD_LIMITS.discordHandle),
    rankId: cleanString(rank?.id ?? '', 128),
    rankName: cleanString(rank?.name ?? '', 60),
    unitId: cleanString(unit?.id ?? '', 128),
    unitName: cleanString(unit?.name ?? '', 60),
    categoryId: cleanString(category?.id ?? '', 128),
    categoryName: cleanString(category?.name ?? '', 60),
    subject: cleanString(draft.subject, FIELD_LIMITS.subject),
    details: cleanString(draft.details, FIELD_LIMITS.details),
    status: 'pending' as InquiryStatus,
    priority: 'normal' as InquiryPriority,
    adminReply: '',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'inquiries', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`);
  }
}

export async function fetchMyInquiries(uid: string): Promise<Inquiry[]> {
  try {
    const q = query(collection(db, 'inquiries'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Omit<Inquiry, 'id'>;
        return {
          id: d.id,
          ...data,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      })
      .sort((a, b) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'inquiries');
  }
}

export async function fetchAllInquiries(): Promise<Inquiry[]> {
  try {
    const q = query(collection(db, 'inquiries'), limit(150));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Omit<Inquiry, 'id'>;
        return {
          id: d.id,
          ...data,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      })
      .sort((a, b) => {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tB - tA;
      });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryByAdmin(
  id: string,
  updates: {
    status: InquiryStatus;
    priority: InquiryPriority;
    adminReply: string;
    adminNote: string;
    rankId?: string;
    rankName?: string;
    unitId?: string;
    unitName?: string;
    categoryId?: string;
    categoryName?: string;
  },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status: updates.status,
      priority: updates.priority,
      adminReply: cleanString(updates.adminReply, FIELD_LIMITS.adminReply),
      adminNote: cleanString(updates.adminNote, FIELD_LIMITS.adminNote),
      ...(updates.rankId !== undefined ? { rankId: cleanString(updates.rankId, 128) } : {}),
      ...(updates.rankName !== undefined ? { rankName: cleanString(updates.rankName, 60) } : {}),
      ...(updates.unitId !== undefined ? { unitId: cleanString(updates.unitId, 128) } : {}),
      ...(updates.unitName !== undefined ? { unitName: cleanString(updates.unitName, 60) } : {}),
      ...(updates.categoryId !== undefined ? { categoryId: cleanString(updates.categoryId, 128) } : {}),
      ...(updates.categoryName !== undefined ? { categoryName: cleanString(updates.categoryName, 60) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
  }
}

export async function fetchAdmins(): Promise<AdminMember[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data() as Omit<AdminMember, 'uid'>;
      return { uid: d.id, ...data, createdAt: toDate(data.createdAt) };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admins');
  }
}

export async function addAdminMember(uid: string, displayName: string, roleLabel: string): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('กรุณาเข้าสู่ระบบก่อน');
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
    throw new Error('รูปแบบ UID ไม่ถูกต้อง (ใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข - และ _)');
  }
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      displayName: cleanString(displayName, 80) || 'แอดมินเสริม',
      roleLabel: cleanString(roleLabel, 60) || 'ผู้ดูแลระบบ',
      addedBy: actorUid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAdminMember(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
  }
}
