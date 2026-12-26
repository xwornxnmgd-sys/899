import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { PRIORITY_LABELS, STATUS_LABELS } from '../../data/defaults';
import { computeInquiryStats, FIELD_LIMITS, filterInquiries, formatThaiDate } from '../../lib/validation';
import type {
  Inquiry,
  InquiryCategory,
  InquiryPriority,
  InquiryStatus,
  MilitaryRank,
  UnitDivision,
} from '../../types/portal';

interface AdminInquiriesTabProps {
  inquiries: Inquiry[];
  ranks: MilitaryRank[];
  units: UnitDivision[];
  categories: InquiryCategory[];
  loading: boolean;
  onRefresh: () => void;
  onUpdate: (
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
  onDelete: (id: string) => Promise<void>;
}

const STATUS_COLOR: Record<InquiryStatus, string> = {
  pending: 'text-[#8F681D]',
  reviewing: 'text-[#2C4A6B]',
  resolved: 'text-[#2F6A42]',
  rejected: 'text-[#883A3A]',
};

export function AdminInquiriesTab({
  inquiries,
  ranks,
  units,
  categories,
  loading,
  onRefresh,
  onUpdate,
  onDelete,
}: AdminInquiriesTabProps) {
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<{
    status: InquiryStatus;
    priority: InquiryPriority;
    adminReply: string;
    adminNote: string;
    rankId: string;
    unitId: string;
    categoryId: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = computeInquiryStats(inquiries);
  const filtered = filterInquiries(inquiries, searchText, statusFilter);

  const openEditor = (item: Inquiry) => {
    setEditingId(item.id);
    setFormState({
      status: item.status,
      priority: item.priority,
      adminReply: item.adminReply ?? '',
      adminNote: item.adminNote ?? '',
      rankId: item.rankId ?? '',
      unitId: item.unitId ?? '',
      categoryId: item.categoryId ?? '',
    });
  };

  const handleSave = async (id: string) => {
    if (!formState) return;
    setSaving(true);
    try {
      const rank = ranks.find((r) => r.id === formState.rankId);
      const unit = units.find((u) => u.id === formState.unitId);
      const cat = categories.find((c) => c.id === formState.categoryId);
      await onUpdate(id, {
        status: formState.status,
        priority: formState.priority,
        adminReply: formState.adminReply,
        adminNote: formState.adminNote,
        rankId: rank?.id ?? '',
        rankName: rank?.name ?? '',
        unitId: unit?.id ?? '',
        unitName: unit?.name ?? '',
        categoryId: cat?.id ?? '',
        categoryName: cat?.name ?? '',
      });
      setEditingId(null);
      setFormState(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-4">
          <p className="text-xs text-[#526058]">คำขอทั้งหมด</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#1A231E] tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-4">
          <p className="text-xs text-[#526058]">รอตรวจสอบ</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#8F681D] tabular-nums">
            {stats.pending}
          </p>
        </div>
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-4">
          <p className="text-xs text-[#526058]">กำลังดำเนินการ</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#2C4A6B] tabular-nums">
            {stats.reviewing}
          </p>
        </div>
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-4">
          <p className="text-xs text-[#526058]">ตอบกลับแล้ว</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#2F6A42] tabular-nums">
            {stats.resolved}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#E9ECE8] rounded-lg overflow-x-auto">
          {(['all', 'pending', 'reviewing', 'resolved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-[#1A231E] shadow-xs'
                  : 'text-[#526058] hover:text-[#1A231E]'
              }`}
            >
              {status === 'all' ? 'ทั้งหมด' : STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="ค้นหาชื่อผู้เล่น ยศ หรือหัวข้อ..."
            aria-label="ค้นหาคำขอทั้งหมด"
            className="px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] w-full lg:w-64 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
          />
          <button
            type="button"
            onClick={onRefresh}
            className="px-3.5 py-2 text-xs font-medium border border-[#DCE1DA] bg-white hover:bg-[#F4F5F3] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            รีเฟรช
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-24 bg-white border border-[#DCE1DA] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-10 text-center text-sm text-[#526058]">
          ยังไม่มีเรื่องติดต่อสอบถามที่ตรงกับตัวกรองครับ
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isEditing = editingId === item.id && formState;
            return (
              <div key={item.id} className="bg-white border border-[#DCE1DA] rounded-xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#526058]">
                      <span className={`font-semibold ${STATUS_COLOR[item.status]}`}>
                        {STATUS_LABELS[item.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>ความสำคัญ: {PRIORITY_LABELS[item.priority]}</span>
                      {item.categoryName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.categoryName}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatThaiDate(item.createdAt)}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#1A231E]">
                      {item.subject}
                    </h3>
                    <p className="text-xs text-[#526058] mt-0.5">
                      {item.playerName}
                      {item.robloxName ? ` · Roblox: ${item.robloxName}` : ''}
                      {item.discordHandle ? ` · Discord: ${item.discordHandle}` : ''}
                      {item.rankName ? ` · ยศ: ${item.rankName}` : ''}
                      {item.unitName ? ` · ${item.unitName}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : openEditor(item))}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-[#DCE1DA] text-[#1A231E] hover:bg-[#F4F5F3] cursor-pointer"
                    >
                      {isEditing ? 'ปิดหน้าต่างแก้ไข' : 'จัดการ / ตอบกลับ'}
                    </button>
                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDelete(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#883A3A] rounded-lg cursor-pointer"
                        >
                          ยืนยันลบ
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-xs text-[#526058] cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`ลบคำขอ ${item.subject}`}
                        className="p-1.5 text-[#526058] hover:text-[#883A3A] rounded-lg hover:bg-[#FBECEC] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm text-[#1A231E] whitespace-pre-wrap leading-relaxed">
                  {item.details}
                </p>

                {!isEditing && item.adminReply && (
                  <p className="mt-3 pt-3 border-t border-[#ECEEEB] text-xs text-[#526058]">
                    <span className="font-semibold text-[var(--color-accent)]">คำตอบที่ส่งแล้ว: </span>
                    {item.adminReply}
                  </p>
                )}

                {isEditing && formState && (
                  <div className="mt-4 pt-4 border-t border-[#DCE1DA] space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#526058] mb-1">สถานะ</label>
                        <select
                          value={formState.status}
                          onChange={(e) =>
                            setFormState({ ...formState, status: e.target.value as InquiryStatus })
                          }
                          className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
                        >
                          {Object.entries(STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#526058] mb-1">
                          ระดับความสำคัญ
                        </label>
                        <select
                          value={formState.priority}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              priority: e.target.value as InquiryPriority,
                            })
                          }
                          className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
                        >
                          {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#526058] mb-1">
                          ปรับยศในคำขอ
                        </label>
                        <select
                          value={formState.rankId}
                          onChange={(e) => setFormState({ ...formState, rankId: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
                        >
                          <option value="">ไม่ระบุ</option>
                          {ranks.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#526058] mb-1">
                          ปรับสังกัด / หน่วย
                        </label>
                        <select
                          value={formState.unitId}
                          onChange={(e) => setFormState({ ...formState, unitId: e.target.value })}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
                        >
                          <option value="">ไม่ระบุ</option>
                          {units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#526058] mb-1">
                        ข้อความตอบกลับผู้เล่น (ผู้ส่งเรื่องจะเห็นข้อความนี้)
                      </label>
                      <textarea
                        rows={3}
                        maxLength={FIELD_LIMITS.adminReply}
                        value={formState.adminReply}
                        onChange={(e) => setFormState({ ...formState, adminReply: e.target.value })}
                        placeholder="เช่น รับทราบครับ วันเสาร์เจอกันที่ลานฝึก 19:00 น. / ปรับยศในเกมให้แล้ว"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#526058] mb-1">
                        โน้ตภายในทีมแอดมิน (ผู้เล่นไม่เห็น)
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.adminNote}
                        value={formState.adminNote}
                        onChange={(e) => setFormState({ ...formState, adminNote: e.target.value })}
                        placeholder="บันทึกช่วยจำสำหรับทีมงาน..."
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setFormState(null);
                        }}
                        className="px-4 py-2 text-xs font-medium text-[#526058] border border-[#DCE1DA] rounded-lg cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSave(item.id)}
                        disabled={saving}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-60"
                      >
                        {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
