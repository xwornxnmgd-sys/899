import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { STATUS_LABELS } from '../data/defaults';
import type { PublicGameAccount } from '../lib/gameAuth';
import { filterInquiries, formatThaiDate } from '../lib/validation';
import type { Inquiry, InquiryStatus } from '../types/portal';

interface MyInquiriesViewProps {
  user: PublicGameAccount | null;
  onSignIn: () => void;
  items: Inquiry[];
  loading: boolean;
  onDelete: (id: string) => Promise<void>;
  onGoToForm: () => void;
}

const STATUS_TEXT_COLOR: Record<InquiryStatus, string> = {
  pending: 'text-[#8F681D]',
  reviewing: 'text-[#2C4A6B]',
  resolved: 'text-[#2F6A42]',
  rejected: 'text-[#883A3A]',
};

export function MyInquiriesView({
  user,
  onSignIn,
  items,
  loading,
  onDelete,
  onGoToForm,
}: MyInquiriesViewProps) {
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!user) {
    return (
      <section className="max-w-xl mx-auto bg-white border border-[#DCE1DA] rounded-xl p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-[#1A231E]">ติดตามคำขอของคุณ</h1>
        <p className="mt-2 text-sm text-[#526058] leading-relaxed">
          เข้าสู่ระบบหรือลงทะเบียนบัญชีในเกมด้วยชื่อในเกมและรหัสผ่าน เพื่อดูประวัติการติดต่อสอบถามและคำตอบจากแอดมินของคุณครับ
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg transition-colors cursor-pointer"
          >
            เข้าสู่ระบบ / ลงทะเบียน
          </button>
          <button
            type="button"
            onClick={onGoToForm}
            className="px-5 py-2.5 text-sm font-medium text-[#1A231E] border border-[#DCE1DA] rounded-lg hover:bg-[#F4F5F3] cursor-pointer"
          >
            กลับหน้าฟอร์ม
          </button>
        </div>
      </section>
    );
  }

  const filtered = filterInquiries(items, searchText, statusFilter);

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A231E]">คำขอของฉัน</h1>
          <p className="mt-1 text-sm text-[#526058]">
            ติดตามสถานะและดูคำตอบจากแอดมินสำหรับเรื่องที่คุณส่งเข้ามา
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToForm}
          className="px-4 py-2 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          ส่งเรื่องใหม่
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#E9ECE8] rounded-lg overflow-x-auto">
          {(['all', 'pending', 'reviewing', 'resolved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-[#1A231E] shadow-xs'
                  : 'text-[#526058] hover:text-[#1A231E]'
              }`}
            >
              {status === 'all' ? 'ทั้งหมด' : STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="ค้นหาชื่อเรื่องหรือรายละเอียด..."
          aria-label="ค้นหาคำขอของฉัน"
          className="px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] md:w-72 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((k) => (
            <div key={k} className="h-28 bg-white border border-[#DCE1DA] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#1A231E]">
            ยังไม่มีรายการคำขอในหมวดนี้
          </p>
          <p className="mt-1.5 text-sm text-[#526058]">
            ถ้ามีคำถามเรื่องยศ กิจกรรม หรือปัญหาในแมพ สามารถกดส่งเรื่องใหม่ได้เลยครับ
          </p>
          <button
            type="button"
            onClick={onGoToForm}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] rounded-lg cursor-pointer"
          >
            ส่งเรื่องแรกของคุณ
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article key={item.id} className="bg-white border border-[#DCE1DA] rounded-xl p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#526058]">
                    <span className={`font-semibold ${STATUS_TEXT_COLOR[item.status]}`}>
                      {STATUS_LABELS[item.status]}
                    </span>
                    {item.categoryName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.categoryName}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatThaiDate(item.createdAt)}</span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-[#1A231E]">
                    {item.subject}
                  </h2>
                  <p className="mt-1 text-xs text-[#526058]">
                    {item.playerName}
                    {item.robloxName ? ` (${item.robloxName})` : ''}
                    {item.rankName ? ` · ยศ ${item.rankName}` : ''}
                    {item.unitName ? ` · ${item.unitName}` : ''}
                  </p>
                </div>

                {item.status === 'pending' && (
                  <div className="shrink-0">
                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#883A3A] rounded-lg cursor-pointer"
                        >
                          {deletingId === item.id ? 'กำลังลบ...' : 'ยืนยันลบ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs text-[#526058] cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`ลบคำขอ ${item.subject}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#526058] hover:text-[#883A3A] rounded-lg hover:bg-[#FBECEC] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ยกเลิกเรื่อง
                      </button>
                    )}
                  </div>
                )}
              </div>

              <p className="mt-3 text-sm text-[#1A231E] whitespace-pre-wrap leading-relaxed">
                {item.details}
              </p>

              {item.adminReply && (
                <div className="mt-4 pt-4 border-t border-[#ECEEEB]">
                  <p className="text-xs font-semibold text-[var(--color-accent)]">คำตอบจากแอดมิน</p>
                  <p className="mt-1 text-sm text-[#1A231E] whitespace-pre-wrap leading-relaxed">
                    {item.adminReply}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
