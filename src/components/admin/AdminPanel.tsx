import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import type { PublicGameAccount } from '../../lib/gameAuth';
import type {
  AccentTheme,
  Announcement,
  Inquiry,
  InquiryCategory,
  InquiryPriority,
  InquiryStatus,
  MilitaryRank,
  PortalSettings,
  UnitDivision,
} from '../../types/portal';
import { AdminAnnouncementsTab } from './AdminAnnouncementsTab';
import { AdminCatalogTab } from './AdminCatalogTab';
import { AdminInquiriesTab } from './AdminInquiriesTab';
import { AdminRanksTab } from './AdminRanksTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTab = 'inquiries' | 'ranks' | 'catalog' | 'announcements' | 'settings';

interface AdminPanelProps {
  user: PublicGameAccount | null;
  deviceAccount: PublicGameAccount | null;
  isAdmin: boolean;
  hasAdminPasscode: boolean;
  onSetupAdminPasscode: (passcode: string, confirmPasscode: string) => Promise<string | null>;
  onUnlockAdmin: (passcode: string) => Promise<string | null>;
  onLockAdmin: () => void;
  onChangeAdminPasscode: (
    oldPasscode: string,
    newPasscode: string,
    confirmPasscode: string,
  ) => Promise<string | null>;
  onResetDeviceAccount: (password: string) => Promise<string | null>;
  settings: PortalSettings;
  ranks: MilitaryRank[];
  units: UnitDivision[];
  categories: InquiryCategory[];
  announcements: Announcement[];
  inquiries: Inquiry[];
  onRefreshInquiries: () => void;
  onUpdateInquiry: (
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
  ) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  onSaveRank: (rank: Omit<MilitaryRank, 'id'> & { id?: string }) => Promise<void>;
  onDeleteRank: (id: string) => Promise<void>;
  onSaveUnit: (unit: Omit<UnitDivision, 'id'> & { id?: string }) => Promise<void>;
  onDeleteUnit: (id: string) => Promise<void>;
  onSaveCategory: (cat: Omit<InquiryCategory, 'id'> & { id?: string }) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onSaveAnnouncement: (ann: Omit<Announcement, 'id'> & { id?: string }) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
  onSaveSettings: (next: PortalSettings) => Promise<void>;
  onResetCatalogDefaults: () => void;
  onPreviewAccent: (theme: AccentTheme) => void;
}

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'inquiries', label: 'รายการคำขอ' },
  { id: 'ranks', label: 'จัดการยศ' },
  { id: 'catalog', label: 'หน่วยและหมวดหมู่' },
  { id: 'announcements', label: 'ประกาศ' },
  { id: 'settings', label: 'ตั้งค่าหน้าเว็บทั้งหมด' },
];

export function AdminPanel(props: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [gateError, setGateError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGateError('');
    setSubmitting(true);
    try {
      const err = props.hasAdminPasscode
        ? await props.onUnlockAdmin(passcode)
        : await props.onSetupAdminPasscode(passcode, confirmPasscode);
      if (err) {
        setGateError(err);
      } else {
        setPasscode('');
        setConfirmPasscode('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!props.isAdmin) {
    return (
      <section className="max-w-md mx-auto bg-white border border-[#DCE1DA] rounded-xl p-7 sm:p-8">
        <div className="text-center">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#1A231E]">
            {props.hasAdminPasscode ? 'ปลดล็อกหลังบ้านแอดมิน' : 'ตั้งรหัสผ่านแอดมินครั้งแรก'}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#526058] leading-relaxed">
            {props.hasAdminPasscode
              ? 'บัญชีผู้เล่นทั่วไปไม่สามารถเข้าหลังบ้านได้ กรุณากรอกรหัสผ่านแอดมินที่ตั้งไว้เพื่อปลดล็อกครับ'
              : 'ระบบแยกสิทธิ์แอดมินออกจากบัญชีผู้เล่น ตั้งรหัสผ่านแอดมินอย่างน้อย 6 ตัวอักษรไว้ใช้งานเฉพาะเจ้าของระบบครับ'}
          </p>
        </div>

        {gateError && (
          <div
            role="alert"
            className="mt-5 px-3.5 py-2.5 text-xs rounded-lg bg-[#FBECEC] border border-[#E5B8B8] text-[#7A2E2E]"
          >
            {gateError}
          </div>
        )}

        <form onSubmit={handleGateSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="admin-passcode-input" className="block text-xs font-medium text-[#1A231E] mb-1">
              {props.hasAdminPasscode ? 'รหัสผ่านแอดมิน' : 'ตั้งรหัสผ่านแอดมิน (อย่างน้อย 6 ตัวอักษร)'}
            </label>
            <input
              id="admin-passcode-input"
              type="password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setGateError('');
              }}
              placeholder={props.hasAdminPasscode ? 'กรอกรหัสผ่านแอดมิน' : 'เช่น admin1234'}
              autoComplete={props.hasAdminPasscode ? 'current-password' : 'new-password'}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
          </div>

          {!props.hasAdminPasscode && (
            <div>
              <label htmlFor="admin-passcode-confirm" className="block text-xs font-medium text-[#1A231E] mb-1">
                ยืนยันรหัสผ่านแอดมิน
              </label>
              <input
                id="admin-passcode-confirm"
                type="password"
                value={confirmPasscode}
                onChange={(e) => {
                  setConfirmPasscode(e.target.value);
                  setGateError('');
                }}
                placeholder="พิมพ์รหัสผ่านแอดมินซ้ำอีกครั้ง"
                autoComplete="new-password"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? 'กำลังตรวจสอบ...'
              : props.hasAdminPasscode
                ? 'ปลดล็อกหลังบ้าน'
                : 'บันทึกรหัสผ่านและเข้าหลังบ้าน'}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A231E]">หลังบ้านแอดมิน</h1>
          <p className="mt-1 text-sm text-[#526058]">
            จัดการข้อมูลและปรับแต่งทุกส่วนของระบบจำลองเกม Roblox ได้ที่นี่
            {props.user ? ` · ผู้ใช้งาน: ${props.user.gameName}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={props.onLockAdmin}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1A231E] border border-[#DCE1DA] bg-white hover:bg-[#F4F5F3] rounded-lg cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          ล็อกหลังบ้าน
        </button>
      </div>

      <div className="flex items-center gap-1 p-1 bg-[#E9ECE8] rounded-lg overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#1A231E] shadow-xs font-semibold'
                : 'text-[#526058] hover:text-[#1A231E]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'inquiries' && (
        <AdminInquiriesTab
          inquiries={props.inquiries}
          ranks={props.ranks}
          units={props.units}
          categories={props.categories}
          loading={false}
          onRefresh={props.onRefreshInquiries}
          onUpdate={props.onUpdateInquiry}
          onDelete={props.onDeleteInquiry}
        />
      )}

      {activeTab === 'ranks' && (
        <AdminRanksTab
          ranks={props.ranks}
          onSaveRank={props.onSaveRank}
          onDeleteRank={props.onDeleteRank}
        />
      )}

      {activeTab === 'catalog' && (
        <AdminCatalogTab
          units={props.units}
          categories={props.categories}
          onSaveUnit={props.onSaveUnit}
          onDeleteUnit={props.onDeleteUnit}
          onSaveCategory={props.onSaveCategory}
          onDeleteCategory={props.onDeleteCategory}
        />
      )}

      {activeTab === 'announcements' && (
        <AdminAnnouncementsTab
          announcements={props.announcements}
          defaultAuthor={props.user?.displayName || props.user?.gameName || 'แอดมิน'}
          onSave={props.onSaveAnnouncement}
          onDelete={props.onDeleteAnnouncement}
        />
      )}

      {activeTab === 'settings' && (
        <AdminSettingsTab
          settings={props.settings}
          deviceAccount={props.deviceAccount}
          onSaveSettings={props.onSaveSettings}
          onResetCatalogDefaults={props.onResetCatalogDefaults}
          onChangeAdminPasscode={props.onChangeAdminPasscode}
          onResetDeviceAccount={props.onResetDeviceAccount}
          onPreviewAccent={props.onPreviewAccent}
        />
      )}
    </section>
  );
}
