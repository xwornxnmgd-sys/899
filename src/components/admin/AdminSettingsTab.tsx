import { useEffect, useState, type FormEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import { ACCENT_THEME_OPTIONS } from '../../data/defaults';
import type { PublicGameAccount } from '../../lib/gameAuth';
import { FIELD_LIMITS, isValidUrlOrEmpty } from '../../lib/validation';
import type { AccentTheme, PortalSettings } from '../../types/portal';

interface AdminSettingsTabProps {
  settings: PortalSettings;
  deviceAccount: PublicGameAccount | null;
  onSaveSettings: (next: PortalSettings) => Promise<void>;
  onResetCatalogDefaults: () => void;
  onChangeAdminPasscode: (
    oldPasscode: string,
    newPasscode: string,
    confirmPasscode: string,
  ) => Promise<string | null>;
  onResetDeviceAccount: (password: string) => Promise<string | null>;
  onPreviewAccent: (theme: AccentTheme) => void;
}

export function AdminSettingsTab({
  settings,
  deviceAccount,
  onSaveSettings,
  onResetCatalogDefaults,
  onChangeAdminPasscode,
  onResetDeviceAccount,
  onPreviewAccent,
}: AdminSettingsTabProps) {
  const [draft, setDraft] = useState<PortalSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [oldPasscode, setOldPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [passcodeMsg, setPasscodeMsg] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [changingPasscode, setChangingPasscode] = useState(false);
  const [confirmCatalogReset, setConfirmCatalogReset] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async () => {
    setError('');
    if (!isValidUrlOrEmpty(draft.mapUrl) || !isValidUrlOrEmpty(draft.discordUrl)) {
      setError('ลิงก์แมพหรือ Discord ต้องขึ้นต้นด้วย https:// หรือ http:// ครับ');
      return;
    }
    setSaving(true);
    try {
      await onSaveSettings(draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="p-3.5 rounded-lg bg-[#FBECEC] border border-[#E5B8B8] text-sm text-[#7A2E2E]">
          {error}
        </div>
      )}

      {/* Branding & Copy */}
      <div className="bg-white border border-[#DCE1DA] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1A231E]">
              ปรับแต่งหน้าเว็บและข้อความทั้งหมด
            </h2>
            <p className="text-xs text-[#526058]">
              เปลี่ยนชื่อเว็บ ชื่อแมพ ข้อความต้อนรับ คำเตือนว่าเป็นระบบจำลอง และสีธีมหลักได้ทั้งหมด
            </p>
          </div>
          {confirmCatalogReset ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onResetCatalogDefaults();
                  setConfirmCatalogReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#883A3A] rounded-lg cursor-pointer"
              >
                ยืนยันคืนค่าเริ่มต้น
              </button>
              <button
                type="button"
                onClick={() => setConfirmCatalogReset(false)}
                className="px-2 py-1.5 text-xs text-[#526058] cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmCatalogReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#DCE1DA] rounded-lg hover:bg-[#F4F5F3] cursor-pointer whitespace-nowrap shrink-0 self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              คืนค่าเริ่มต้น
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ชื่อระบบ / แบรนด์</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.siteName}
              value={draft.siteName}
              onChange={(e) => setDraft({ ...draft, siteName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ชื่อแมพ Roblox</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.mapName}
              value={draft.mapName}
              onChange={(e) => setDraft({ ...draft, mapName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#526058] mb-1">หัวข้อหลักหน้าแรก</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.heroTitle}
              value={draft.heroTitle}
              onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#526058] mb-1">คำโปรยหน้าแรก</label>
            <textarea
              rows={2}
              maxLength={FIELD_LIMITS.heroSubtitle}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#526058] mb-1">
              ข้อความชี้แจง (จำลองเกม ไม่ใช่ราชการจริง)
            </label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.disclaimerText}
              value={draft.disclaimerText}
              onChange={(e) => setDraft({ ...draft, disclaimerText: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#526058] mb-1">
              ข้อความต้อนรับเหนือฟอร์ม
            </label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.welcomeNotice}
              value={draft.welcomeNotice ?? ''}
              onChange={(e) => setDraft({ ...draft, welcomeNotice: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ลิงก์แมพ Roblox</label>
            <input
              type="url"
              maxLength={FIELD_LIMITS.mapUrl}
              value={draft.mapUrl ?? ''}
              onChange={(e) => setDraft({ ...draft, mapUrl: e.target.value })}
              placeholder="https://www.roblox.com/games/..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ลิงก์ Discord ชุมชน</label>
            <input
              type="url"
              maxLength={FIELD_LIMITS.discordUrl}
              value={draft.discordUrl ?? ''}
              onChange={(e) => setDraft({ ...draft, discordUrl: e.target.value })}
              placeholder="https://discord.gg/..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
        </div>

        {/* Theme picker */}
        <div className="pt-4 border-t border-[#ECEEEB]">
          <p className="text-xs font-medium text-[#526058] mb-2">สีธีมหลักของระบบ</p>
          <div className="flex flex-wrap gap-2">
            {ACCENT_THEME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDraft({ ...draft, accentTheme: opt.id });
                  onPreviewAccent(opt.id);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                  draft.accentTheme === opt.id
                    ? 'border-[#1A231E] bg-[#F4F5F3] text-[#1A231E]'
                    : 'border-[#DCE1DA] bg-white text-[#526058]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: opt.swatch }}
                  aria-hidden="true"
                />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Form customization */}
      <div className="bg-white border border-[#DCE1DA] rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1A231E]">
            ปรับแต่งแบบฟอร์มติดต่อสอบถาม
          </h2>
          <p className="text-xs text-[#526058]">
            เปลี่ยนชื่อช่องกรอก และเปิด-ปิดช่องที่ไม่ต้องการใช้งานได้อิสระ
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">หัวข้อฟอร์ม</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.contactFormTitle}
              value={draft.contactFormTitle}
              onChange={(e) => setDraft({ ...draft, contactFormTitle: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ป้ายช่องชื่อในระบบ</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.fieldLabel}
              value={draft.nameFieldLabel}
              onChange={(e) => setDraft({ ...draft, nameFieldLabel: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ป้ายช่องชื่อเรื่อง</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.fieldLabel}
              value={draft.subjectFieldLabel}
              onChange={(e) => setDraft({ ...draft, subjectFieldLabel: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ป้ายช่องยศทหาร</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.fieldLabel}
              value={draft.rankFieldLabel}
              onChange={(e) => setDraft({ ...draft, rankFieldLabel: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ป้ายช่องหน่วย/สังกัด</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.fieldLabel}
              value={draft.unitFieldLabel}
              onChange={(e) => setDraft({ ...draft, unitFieldLabel: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">ป้ายช่องประเภทเรื่อง</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.fieldLabel}
              value={draft.categoryFieldLabel}
              onChange={(e) => setDraft({ ...draft, categoryFieldLabel: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {[
            { key: 'allowNewInquiries' as const, label: 'เปิดรับเรื่องใหม่ผ่านหน้าเว็บ' },
            { key: 'showRankField' as const, label: 'แสดงช่องเลือกยศทหาร' },
            { key: 'showUnitField' as const, label: 'แสดงช่องเลือกหน่วย/สังกัด' },
            { key: 'showCategoryField' as const, label: 'แสดงช่องเลือกประเภทเรื่อง' },
            { key: 'showDiscordField' as const, label: 'แสดงช่อง Discord' },
            { key: 'requireRobloxName' as const, label: 'บังคับกรอกชื่อบัญชี Roblox' },
          ].map((toggle) => (
            <label
              key={toggle.key}
              className="flex items-center gap-2.5 text-sm text-[#1A231E] cursor-pointer py-1"
            >
              <input
                type="checkbox"
                checked={draft[toggle.key]}
                onChange={(e) => setDraft({ ...draft, [toggle.key]: e.target.checked })}
                className="w-4 h-4 accent-[var(--color-accent)]"
              />
              {toggle.label}
            </label>
          ))}
        </div>

        <div className="flex justify-end pt-4 border-t border-[#ECEEEB]">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-60"
          >
            {saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าทั้งหมด'}
          </button>
        </div>
      </div>

      {/* Admin Passcode Rotation */}
      <form
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          setPasscodeMsg(null);
          setChangingPasscode(true);
          try {
            const err = await onChangeAdminPasscode(oldPasscode, newPasscode, confirmPasscode);
            if (err) {
              setPasscodeMsg({ text: err, tone: 'err' });
            } else {
              setOldPasscode('');
              setNewPasscode('');
              setConfirmPasscode('');
              setPasscodeMsg({ text: 'เปลี่ยนรหัสผ่านแอดมินเรียบร้อยแล้วครับ', tone: 'ok' });
            }
          } finally {
            setChangingPasscode(false);
          }
        }}
        className="bg-white border border-[#DCE1DA] rounded-xl p-6 space-y-4"
        noValidate
      >
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1A231E]">
            เปลี่ยนรหัสผ่านแอดมิน
          </h2>
          <p className="text-xs text-[#526058]">
            ต้องกรอกรหัสผ่านแอดมินเดิมเพื่อยืนยันก่อนเปลี่ยนเป็นรหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            value={oldPasscode}
            onChange={(e) => {
              setOldPasscode(e.target.value);
              setPasscodeMsg(null);
            }}
            placeholder="รหัสผ่านแอดมินเดิม"
            autoComplete="current-password"
            className="px-3.5 py-2 text-xs rounded-lg border border-[#DCE1DA]"
          />
          <input
            type="password"
            value={newPasscode}
            onChange={(e) => {
              setNewPasscode(e.target.value);
              setPasscodeMsg(null);
            }}
            placeholder="รหัสผ่านแอดมินใหม่ (≥ 6 ตัว)"
            autoComplete="new-password"
            className="px-3.5 py-2 text-xs rounded-lg border border-[#DCE1DA]"
          />
          <input
            type="password"
            value={confirmPasscode}
            onChange={(e) => {
              setConfirmPasscode(e.target.value);
              setPasscodeMsg(null);
            }}
            placeholder="ยืนยันรหัสผ่านแอดมินใหม่"
            autoComplete="new-password"
            className="px-3.5 py-2 text-xs rounded-lg border border-[#DCE1DA]"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            {passcodeMsg && (
              <p
                className={`text-xs ${
                  passcodeMsg.tone === 'ok' ? 'text-[var(--color-accent)]' : 'text-[#883A3A]'
                }`}
              >
                {passcodeMsg.text}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={changingPasscode}
            className="px-5 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {changingPasscode ? 'กำลังอัปเดต...' : 'อัปเดตรหัสผ่านแอดมิน'}
          </button>
        </div>
      </form>

      {/* Device Account Management */}
      {deviceAccount && (
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1A231E]">
              บัญชีผู้เล่นที่ผูกกับเครื่องนี้ (1 บัญชีต่อเครื่อง)
            </h2>
            <p className="text-xs text-[#526058]">
              ชื่อในเกม: <span className="font-semibold text-[#1A231E]">{deviceAccount.gameName}</span>
              {' · '}ชื่อเล่น: {deviceAccount.displayName}
              {' · '}สิทธิ์บัญชี: ผู้เล่นทั่วไป
            </p>
          </div>

          <div className="pt-3 border-t border-[#ECEEEB] space-y-2">
            <p className="text-xs text-[#526058]">
              หากต้องการเปลี่ยนบัญชีผู้เล่นใหม่ในเครื่องนี้ กรอกรหัสผ่านของบัญชีปัจจุบันเพื่อล้างการผูกเครื่อง (รหัสผ่านแอดมินจะไม่ถูกล้าง)
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="password"
                value={resetPassword}
                onChange={(e) => {
                  setResetPassword(e.target.value);
                  setResetMsg('');
                }}
                placeholder="กรอกรหัสผ่านบัญชีผู้เล่นปัจจุบันเพื่อยืนยันรีเซ็ต"
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#DCE1DA]"
              />
              <button
                type="button"
                onClick={async () => {
                  const err = await onResetDeviceAccount(resetPassword);
                  if (err) {
                    setResetMsg(err);
                  } else {
                    setResetPassword('');
                    setResetMsg('');
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#883A3A] hover:bg-[#6E2D2D] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                รีเซ็ตบัญชีผู้เล่นในเครื่องนี้
              </button>
            </div>
            {resetMsg && <p className="text-xs text-[#883A3A]">{resetMsg}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
