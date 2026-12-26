import type {
  AccentTheme,
  Announcement,
  BadgeStyle,
  InquiryCategory,
  InquiryPriority,
  InquiryStatus,
  MilitaryRank,
  PortalSettings,
  RankTier,
  UnitDivision,
} from '../types/portal';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'xwornxnmgd@gmail.com';

export const PORTAL_IMAGES = {
  heroBase: '/src/assets/images/hero_roblox_base_1798309594208.jpg',
  academyCard: '/src/assets/images/unit_academy_card_1798309595748.jpg',
  commandCard: '/src/assets/images/unit_command_card_1798309593626.jpg',
} as const;

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  siteName: 'ฐานบัญชาการ RP',
  heroTitle: 'ศูนย์ติดต่อสอบถาม ค่ายจำลอง Roblox',
  heroSubtitle:
    'ส่งคำถาม แจ้งเรื่องในแมพ ขอยศ หรือสมัครเข้าสังกัดในเกมได้ที่นี่ พร้อมระบบหลังบ้านที่แอดมินปรับแต่งชื่อยศ หน่วย และข้อความทั้งหมดได้',
  disclaimerText:
    'ระบบนี้สร้างไว้สำหรับจำลองการเล่นเกม Roblox เท่านั้น ไม่ใช่หน่วยงานหรือระบบราชการจริง',
  mapName: 'ค่ายผาเขียว RP (เซิร์ฟเวอร์ไทย)',
  mapUrl: '',
  discordUrl: '',
  welcomeNotice:
    'ยินดีต้อนรับผู้เล่นทุกสายครับ ถ้าอยากถามเรื่องเวลาฝึก สมัครหน่วย หรือขอปรับยศในเกม ส่งเรื่องไว้ได้เลย ไม่ต้องเกร็ง',
  contactFormTitle: 'ส่งเรื่องติดต่อสอบถาม',
  contactFormDescription:
    'กรอกชื่อในระบบ ชื่อในเกม Roblox เลือกยศ และบอกรายละเอียดเรื่องที่อยากคุยกับแอดมิน',
  nameFieldLabel: 'ชื่อในระบบ / ชื่อเล่น',
  subjectFieldLabel: 'ชื่อเรื่อง',
  detailsFieldLabel: 'รายละเอียดเพิ่มเติม',
  rankFieldLabel: 'ยศในเกมปัจจุบัน',
  unitFieldLabel: 'สังกัด / หน่วย',
  categoryFieldLabel: 'ประเภทเรื่อง',
  showRankField: true,
  showUnitField: true,
  showCategoryField: true,
  showDiscordField: true,
  requireRobloxName: true,
  allowNewInquiries: true,
  accentTheme: 'olive',
  footerNote: 'จัดทำขึ้นเพื่อความสนุกในการเล่น Roleplay บน Roblox เท่านั้น · ปรับแต่งได้เต็มที่โดยแอดมิน',
};

export const DEFAULT_RANKS: MilitaryRank[] = [
  {
    id: 'rank_pvt',
    name: 'พลทหาร',
    shortCode: 'PVT',
    tier: 'enlisted',
    sortOrder: 10,
    badgeStyle: 'chevron',
    description: 'ผู้เล่นใหม่ที่เข้ามาเดินเล่นและเริ่มฝึกเบื้องต้นในค่าย',
    permissionsNote: 'เข้าลานฝึกและส่งคำถามได้',
    isActive: true,
  },
  {
    id: 'rank_pfc',
    name: 'สิบตรี',
    shortCode: 'PFC',
    tier: 'nco',
    sortOrder: 20,
    badgeStyle: 'chevron',
    description: 'ผ่านการฝึกพื้นฐานในแมพแล้ว พร้อมเข้าร่วมกิจกรรมกลุ่ม',
    permissionsNote: 'สมัครเข้าสังกัดย่อยได้',
    isActive: true,
  },
  {
    id: 'rank_cpl',
    name: 'สิบโท',
    shortCode: 'CPL',
    tier: 'nco',
    sortOrder: 30,
    badgeStyle: 'stripe',
    description: 'ช่วยดูแลระเบียบแถวและแนะนำเพื่อนใหม่ในเซิร์ฟเวอร์',
    permissionsNote: 'ช่วยครูฝึกคุมแถวได้',
    isActive: true,
  },
  {
    id: 'rank_sgt',
    name: 'สิบเอก',
    shortCode: 'SGT',
    tier: 'nco',
    sortOrder: 40,
    badgeStyle: 'stripe',
    description: 'หัวหน้าหมู่เล็กในเกม นำทีมทำภารกิจจำลองและกิจกรรมเสาร์-อาทิตย์',
    permissionsNote: 'นำทีมฝึกด่านอุปสรรคได้',
    isActive: true,
  },
  {
    id: 'rank_smsg',
    name: 'จ่าสิบเอก',
    shortCode: 'MSG',
    tier: 'nco',
    sortOrder: 50,
    badgeStyle: 'shield',
    description: 'รุ่นพี่สายฝึก สนับสนุนดูแลความเรียบร้อยในค่ายและตอบคำถามผู้เล่นใหม่',
    permissionsNote: 'เบิกอุปกรณ์ฝึกในเกมได้',
    isActive: true,
  },
  {
    id: 'rank_2lt',
    name: 'ร้อยตรี',
    shortCode: '2LT',
    tier: 'officer',
    sortOrder: 60,
    badgeStyle: 'bar',
    description: 'นายทหารสัญญาบัตรระดับเริ่มต้น คอยประสานกิจกรรมในสังกัด',
    permissionsNote: 'เปิดห้องซ้อมย่อยได้',
    isActive: true,
  },
  {
    id: 'rank_1lt',
    name: 'ร้อยโท',
    shortCode: '1LT',
    tier: 'officer',
    sortOrder: 70,
    badgeStyle: 'bar',
    description: 'รองผู้บังคับกองร้อยในเกม ช่วยจัดตารางซ้อมและกิจกรรม Roleplay',
    permissionsNote: 'จัดอีเวนต์ประจำสัปดาห์ได้',
    isActive: true,
  },
  {
    id: 'rank_cpt',
    name: 'ร้อยเอก',
    shortCode: 'CPT',
    tier: 'officer',
    sortOrder: 80,
    badgeStyle: 'bar',
    description: 'ผู้ดูแลกิจกรรมหลักของหน่วย ประสานงานระหว่างสายงานต่างๆ',
    permissionsNote: 'เสนอรายชื่อเลื่อนยศให้แอดมินได้',
    isActive: true,
  },
  {
    id: 'rank_maj',
    name: 'พันตรี',
    shortCode: 'MAJ',
    tier: 'officer',
    sortOrder: 90,
    badgeStyle: 'star',
    description: 'ฝ่ายวางแผนกิจกรรมและภารกิจสนุกๆ ให้คนในแมพเล่นร่วมกัน',
    permissionsNote: 'ดูแลตารางฝึกทั้งค่าย',
    isActive: true,
  },
  {
    id: 'rank_col',
    name: 'พันเอก',
    shortCode: 'COL',
    tier: 'command',
    sortOrder: 100,
    badgeStyle: 'star',
    description: 'หัวหน้าสังกัดใหญ่ ดูแลภาพรวมการสวมบทบาทและทีมงานในเกม',
    permissionsNote: 'อนุมัติแผนอีเวนต์ใหญ่',
    isActive: true,
  },
  {
    id: 'rank_gen',
    name: 'พลเอก',
    shortCode: 'GEN',
    tier: 'command',
    sortOrder: 110,
    badgeStyle: 'star',
    description: 'ผู้ดูแลสูงสุดในบทบาทสมมติของเซิร์ฟเวอร์',
    permissionsNote: 'ดูแลกฎและยศทั้งหมดร่วมกับแอดมิน',
    isActive: true,
  },
];

export const DEFAULT_UNITS: UnitDivision[] = [
  {
    id: 'unit_academy',
    name: 'กองพันฝึกหัด',
    code: 'TRN',
    description: 'ค่ายต้อนรับผู้เล่นใหม่ ฝึกวิ่งด่าน เดินแถว และทำความรู้จักระบบแมพ',
    leadTitle: 'ครูฝึกประจำค่าย',
    sortOrder: 10,
    isActive: true,
  },
  {
    id: 'unit_mp',
    name: 'สารวัตรทหาร (RP)',
    code: 'MP',
    description: 'ช่วยดูแลกติกาในเกม เตือนคนที่แกล้งหรือสแปมแชทแบบเป็นกันเอง',
    leadTitle: 'หัวหน้าเวรแมพ',
    sortOrder: 20,
    isActive: true,
  },
  {
    id: 'unit_spec',
    name: 'หน่วยรบพิเศษ (RP)',
    code: 'SF',
    description: 'ทีมสายอีเวนต์ เล่นภารกิจจำลองและโชว์ตัวในกิจกรรมใหญ่ประจำสัปดาห์',
    leadTitle: 'หัวหน้าชุดอีเวนต์',
    sortOrder: 30,
    isActive: true,
  },
  {
    id: 'unit_hq',
    name: 'กองอำนวยการ & แอดมิน',
    code: 'HQ',
    description: 'ทีมหลังบ้านคอยตอบคำถาม ปรับยศ อัปเดตแมพ และรับฟังไอเดียจากผู้เล่น',
    leadTitle: 'ผู้ดูแลเซิร์ฟเวอร์',
    sortOrder: 40,
    isActive: true,
  },
];

export const DEFAULT_CATEGORIES: InquiryCategory[] = [
  {
    id: 'cat_general',
    name: 'สอบถามทั่วไป',
    description: 'ถามเวลาเปิดเซิร์ฟ วิธีเล่น หรือรายละเอียดกิจกรรมต่างๆ',
    sortOrder: 10,
    isActive: true,
  },
  {
    id: 'cat_rank',
    name: 'ขอยศ / เลื่อนยศในเกม',
    description: 'แจ้งชื่อในเกมและผลงานการเข้าร่วมฝึกเพื่อให้แอดมินพิจารณา',
    sortOrder: 20,
    isActive: true,
  },
  {
    id: 'cat_unit',
    name: 'สมัครเข้าหน่วย / ย้ายสังกัด',
    description: 'แจ้งความประสงค์ขอเข้าหน่วยฝึก หรือย้ายไปเล่นสายอื่น',
    sortOrder: 30,
    isActive: true,
  },
  {
    id: 'cat_bug',
    name: 'แจ้งบั๊ก / ปัญหาในแมพ',
    description: 'เจอจุดติดบั๊ก ประตูเปิดไม่ได้ หรือระบบเกมเพี้ยน แจ้งไว้ได้เลย',
    sortOrder: 40,
    isActive: true,
  },
  {
    id: 'cat_idea',
    name: 'เสนอไอเดียสนุกๆ',
    description: 'อยากให้เพิ่มด่าน ยศใหม่ หรืออีเวนต์แบบไหน พิมพ์บอกทีมงานได้',
    sortOrder: 50,
    isActive: true,
  },
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_welcome',
    title: 'ยินดีต้อนรับสู่ศูนย์ติดต่อสอบถามจำลองเกม Roblox',
    body: 'เว็บไซต์นี้ใช้สำหรับคุยกับแอดมิน แจ้งปัญหา และขอยศในเกมเท่านั้น ไม่เกี่ยวข้องกับหน่วยงานราชการจริง แอดมินสามารถแก้ไขประกาศ ชื่อยศ และหัวข้อทั้งหมดได้จากหลังบ้านครับ',
    tag: 'แจ้งเพื่อทราบ',
    pinned: true,
    authorName: 'ทีมงานดูแลแมพ',
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'ann_training',
    title: 'กิจกรรมเดินแถวและวิ่งด่านประจำวันเสาร์',
    body: 'ทุกวันเสาร์เวลา 19:00 น. มีกิจกรรมฝึกเบาๆ พร้อมแจกแต้มยศสำหรับสายเล่นสนุก ผู้เล่นใหม่ยศพลทหารเข้าร่วมได้ทันที ไม่ต้องมีประสบการณ์มาก่อน',
    tag: 'กิจกรรมในเกม',
    pinned: false,
    authorName: 'กองพันฝึกหัด',
    createdAt: '2026-12-22T12:00:00.000Z',
    updatedAt: '2026-12-22T12:00:00.000Z',
  },
  {
    id: 'ann_ranks_custom',
    title: 'เปิดปรับแต่งชื่อยศและหน่วยผ่านหลังบ้านแล้ว',
    body: 'ผู้ดูแลระบบสามารถเพิ่ม ลบ จัดลำดับยศ เปลี่ยนสีธีม และซ่อนหรือแสดงช่องกรอกในแบบฟอร์มได้ตามต้องการ ทุกอย่างบันทึกบนคลาวด์ทันที',
    tag: 'อัปเดตระบบ',
    pinned: false,
    authorName: 'กองอำนวยการ',
    createdAt: '2026-12-24T09:00:00.000Z',
    updatedAt: '2026-12-24T09:00:00.000Z',
  },
];

export const RANK_TIER_LABELS: Record<RankTier, string> = {
  enlisted: 'พลทหาร',
  nco: 'ชั้นประทวน',
  officer: 'ชั้นสัญญาบัตร',
  command: 'ผู้บังคับบัญชา',
};

export const BADGE_STYLE_LABELS: Record<BadgeStyle, string> = {
  chevron: 'บั้งแหลม',
  stripe: 'แถบบั้ง',
  bar: 'ขีดดาว/แถบ',
  star: 'ดาว',
  shield: 'โล่',
};

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  pending: 'รอตรวจสอบ',
  reviewing: 'กำลังดำเนินการ',
  resolved: 'ตอบกลับแล้ว',
  rejected: 'ไม่ผ่าน/ปิดเรื่อง',
};

export const PRIORITY_LABELS: Record<InquiryPriority, string> = {
  low: 'ทั่วไป',
  normal: 'ปกติ',
  high: 'เร่งด่วน',
};

export const ACCENT_THEME_OPTIONS: { id: AccentTheme; label: string; swatch: string }[] = [
  { id: 'olive', label: 'เขียวมะกอก', swatch: '#3F6248' },
  { id: 'navy', label: 'กรมท่า', swatch: '#2C4A6B' },
  { id: 'sand', label: 'ทะเลทราย', swatch: '#826238' },
  { id: 'crimson', label: 'แดงการ์ด', swatch: '#883A3A' },
];
