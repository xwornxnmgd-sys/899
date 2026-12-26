import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import type { PublicGameAccount } from '../lib/gameAuth';
import type {
  InquiryCategory,
  InquiryDraft,
  MilitaryRank,
  PortalSettings,
  UnitDivision,
} from '../types/portal';
import { FIELD_LIMITS, validateInquiryDraft, type DraftErrors } from '../lib/validation';

interface InquiryFormSectionProps {
  settings: PortalSettings;
  ranks: MilitaryRank[];
  units: UnitDivision[];
  categories: InquiryCategory[];
  draft: InquiryDraft;
  onDraftChange: (patch: Partial<InquiryDraft>) => void;
  user: PublicGameAccount | null;
  onRequireSignIn: () => void;
  onSubmitInquiry: (draft: InquiryDraft) => Promise<void>;
  onGoToMyInquiries: () => void;
}

export function InquiryFormSection({
  settings,
  ranks,
  units,
  categories,
  draft,
  onDraftChange,
  user,
  onRequireSignIn,
  onSubmitInquiry,
  onGoToMyInquiries,
}: InquiryFormSectionProps) {
  const [errors, setErrors] = useState<DraftErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const activeRanks = ranks.filter((r) => r.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  const activeUnits = units.filter((u) => u.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  const activeCategories = categories
    .filter((c) => c.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmittedSuccess(false);

    const validationErrors = validateInquiryDraft(draft, settings);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (!user) {
      onRequireSignIn();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitInquiry(draft);
      setSubmittedSuccess(true);
      setErrors({});
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'ส่งเรื่องไม่สำเร็จ กรุณาลองใหม่ครับ');
    } finally {
      setSubmitting(false);
    }
  };

  if (!settings.allowNewInquiries) {
    return (
      <section
        id="inquiry-form"
        className="bg-white border border-[#DCE1DA] rounded-xl p-8 text-center"
      >
        <h2 className="font-display text-2xl font-semibold text-[#1A231E]">
          ปิดรับเรื่องชั่วคราว
        </h2>
        <p className="mt-2 text-sm text-[#526058]">
          แอดมินปิดฟอร์มส่งเรื่องชั่วคราวครับ สามารถดูประกาศหรือทำเนียบยศรอไว้ก่อนได้เลย
        </p>
      </section>
    );
  }

  return (
    <section id="inquiry-form" className="bg-white border border-[#DCE1DA] rounded-xl p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-semibold text-[#1A231E]">
          {settings.contactFormTitle}
        </h2>
        {settings.contactFormDescription && (
          <p className="mt-1.5 text-sm text-[#526058] max-w-2xl leading-relaxed">
            {settings.contactFormDescription}
          </p>
        )}
      </div>

      {submittedSuccess && (
        <div
          role="status"
          className="mb-6 p-4 rounded-lg bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm text-[#1A231E]">
            <CheckCircle2 className="w-5 h-5 text-[var(--color-accent)] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">ส่งเรื่องและบันทึกข้อมูลเรียบร้อยแล้วครับ</p>
              <p className="text-xs text-[#526058] mt-0.5">
                แอดมินจะเห็นรายการของคุณในหลังบ้าน และตอบกลับได้ทันที
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToMyInquiries}
            className="text-xs font-semibold text-[var(--color-accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            ดูสถานะคำขอของฉัน →
          </button>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-6 p-3.5 rounded-lg bg-[#FBECEC] border border-[#E5B8B8] text-sm text-[#7A2E2E]"
        >
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="inq-player-name"
              className="block text-sm font-medium text-[#1A231E] mb-1.5"
            >
              {settings.nameFieldLabel} <span className="text-[#883A3A]">*</span>
            </label>
            <input
              id="inq-player-name"
              type="text"
              maxLength={FIELD_LIMITS.playerName}
              value={draft.playerName}
              onChange={(e) => {
                onDraftChange({ playerName: e.target.value });
                if (errors.playerName) setErrors((prev) => ({ ...prev, playerName: undefined }));
              }}
              placeholder="เช่น ต้นข้าว, บอส"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
            {errors.playerName && (
              <p className="mt-1 text-xs text-[#883A3A]">{errors.playerName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="inq-roblox-name"
              className="block text-sm font-medium text-[#1A231E] mb-1.5"
            >
              ชื่อในเกม Roblox{' '}
              {settings.requireRobloxName && <span className="text-[#883A3A]">*</span>}
            </label>
            <input
              id="inq-roblox-name"
              type="text"
              maxLength={FIELD_LIMITS.robloxName}
              value={draft.robloxName}
              onChange={(e) => {
                onDraftChange({ robloxName: e.target.value });
                if (errors.robloxName) setErrors((prev) => ({ ...prev, robloxName: undefined }));
              }}
              placeholder="เช่น @TonKhao_RBX"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
            {errors.robloxName && (
              <p className="mt-1 text-xs text-[#883A3A]">{errors.robloxName}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {settings.showRankField && (
            <div>
              <label
                htmlFor="inq-rank"
                className="block text-sm font-medium text-[#1A231E] mb-1.5"
              >
                {settings.rankFieldLabel}
              </label>
              <select
                id="inq-rank"
                value={draft.rankId}
                onChange={(e) => onDraftChange({ rankId: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              >
                <option value="">ไม่ระบุยศ / ผู้เล่นใหม่</option>
                {activeRanks.map((rank) => (
                  <option key={rank.id} value={rank.id}>
                    {rank.name} ({rank.shortCode})
                  </option>
                ))}
              </select>
            </div>
          )}

          {settings.showUnitField && (
            <div>
              <label
                htmlFor="inq-unit"
                className="block text-sm font-medium text-[#1A231E] mb-1.5"
              >
                {settings.unitFieldLabel}
              </label>
              <select
                id="inq-unit"
                value={draft.unitId}
                onChange={(e) => onDraftChange({ unitId: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              >
                <option value="">ยังไม่สังกัดหน่วย</option>
                {activeUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name} ({unit.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          {settings.showCategoryField && (
            <div>
              <label
                htmlFor="inq-category"
                className="block text-sm font-medium text-[#1A231E] mb-1.5"
              >
                {settings.categoryFieldLabel}
              </label>
              <select
                id="inq-category"
                value={draft.categoryId}
                onChange={(e) => onDraftChange({ categoryId: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              >
                <option value="">เลือกหมวดหมู่</option>
                {activeCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className={settings.showDiscordField ? 'md:col-span-2' : 'md:col-span-3'}>
            <label
              htmlFor="inq-subject"
              className="block text-sm font-medium text-[#1A231E] mb-1.5"
            >
              {settings.subjectFieldLabel} <span className="text-[#883A3A]">*</span>
            </label>
            <input
              id="inq-subject"
              type="text"
              maxLength={FIELD_LIMITS.subject}
              value={draft.subject}
              onChange={(e) => {
                onDraftChange({ subject: e.target.value });
                if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
              }}
              placeholder="เช่น สอบถามเวลาซ้อมวันเสาร์ / ขอยศสิบเอกในเกม"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
            {errors.subject && <p className="mt-1 text-xs text-[#883A3A]">{errors.subject}</p>}
          </div>

          {settings.showDiscordField && (
            <div>
              <label
                htmlFor="inq-discord"
                className="block text-sm font-medium text-[#1A231E] mb-1.5"
              >
                Discord (ถ้ามี)
              </label>
              <input
                id="inq-discord"
                type="text"
                maxLength={FIELD_LIMITS.discordHandle}
                value={draft.discordHandle}
                onChange={(e) => onDraftChange({ discordHandle: e.target.value })}
                placeholder="เช่น player_th"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="inq-details" className="block text-sm font-medium text-[#1A231E]">
              {settings.detailsFieldLabel} <span className="text-[#883A3A]">*</span>
            </label>
            <span className="text-xs text-[#526058] tabular-nums">
              {draft.details.length}/{FIELD_LIMITS.details}
            </span>
          </div>
          <textarea
            id="inq-details"
            rows={4}
            maxLength={FIELD_LIMITS.details}
            value={draft.details}
            onChange={(e) => {
              onDraftChange({ details: e.target.value });
              if (errors.details) setErrors((prev) => ({ ...prev, details: undefined }));
            }}
            placeholder="พิมพ์รายละเอียดที่อยากถามหรือแจ้งแอดมินได้เลยครับ..."
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] resize-y"
          />
          {errors.details && <p className="mt-1 text-xs text-[#883A3A]">{errors.details}</p>}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#ECEEEB]">
          <p className="text-xs text-[#526058]">
            {user
              ? `จะบันทึกในบัญชีเกม ${user.gameName} (${user.displayName})`
              : 'กรอกข้อมูลไว้ก่อนได้ครับ เมื่อกดส่งระบบจะให้ลงทะเบียนหรือเข้าสู่ระบบด้วยชื่อในเกมและรหัสผ่าน'}
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            {submitting ? 'กำลังบันทึก...' : user ? 'ส่งเรื่องสอบถาม' : 'เข้าสู่ระบบและส่งเรื่อง'}
          </button>
        </div>
      </form>
    </section>
  );
}
