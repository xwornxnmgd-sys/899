import { useState } from 'react';
import { Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { FIELD_LIMITS, formatThaiDate, sortAnnouncements } from '../../lib/validation';
import type { Announcement } from '../../types/portal';

interface AdminAnnouncementsTabProps {
  announcements: Announcement[];
  defaultAuthor: string;
  onSave: (ann: Omit<Announcement, 'id'> & { id?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function AdminAnnouncementsTab({
  announcements,
  defaultAuthor,
  onSave,
  onDelete,
}: AdminAnnouncementsTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    id: undefined as string | undefined,
    title: '',
    tag: 'แจ้งเพื่อทราบ',
    body: '',
    authorName: defaultAuthor,
    pinned: false,
  });

  const sorted = sortAnnouncements(announcements);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1A231E]">
            ประกาศและข่าวสาร ({sorted.length})
          </h2>
          <p className="text-xs text-[#526058]">โพสต์ตารางซ้อม อัปเดตแมพ หรือข่าวแจ้งผู้เล่น</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({
              id: undefined,
              title: '',
              tag: 'กิจกรรมในเกม',
              body: '',
              authorName: defaultAuthor,
              pinned: false,
            });
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          สร้างประกาศ
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              maxLength={FIELD_LIMITS.announcementTitle}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="หัวข้อประกาศ"
              className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
            <input
              type="text"
              maxLength={FIELD_LIMITS.announcementTag}
              value={form.tag}
              onChange={(e) => setForm({ ...form, tag: e.target.value })}
              placeholder="หมวด เช่น กิจกรรม"
              className="px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>
          <textarea
            rows={4}
            maxLength={FIELD_LIMITS.announcementBody}
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder="เนื้อหาประกาศ..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
          />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <input
                type="text"
                maxLength={FIELD_LIMITS.authorName}
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                placeholder="ชื่อผู้โพสต์"
                className="px-3 py-1.5 text-xs rounded-lg border border-[#DCE1DA]"
              />
              <label className="inline-flex items-center gap-1.5 text-xs text-[#1A231E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.pinned}
                  onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                  className="accent-[var(--color-accent)]"
                />
                ปักหมุดไว้บนสุด
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3 py-1.5 text-xs border border-[#DCE1DA] rounded-lg cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!form.title.trim() || !form.body.trim()) return;
                  await onSave(form);
                  setShowForm(false);
                }}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[var(--color-accent)] rounded-lg cursor-pointer"
              >
                บันทึกประกาศ
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {sorted.map((ann) => (
          <div
            key={ann.id}
            className="bg-white border border-[#DCE1DA] rounded-xl p-5 flex items-start justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#526058]">
                {ann.pinned && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-accent)]">
                    <Pin className="w-3 h-3" />
                    ปักหมุด
                  </span>
                )}
                <span>{ann.tag}</span>
                <span>·</span>
                <span>{ann.authorName}</span>
                <span>·</span>
                <span className="tabular-nums">{formatThaiDate(ann.createdAt)}</span>
              </div>
              <h3 className="mt-1 font-display text-base font-semibold text-[#1A231E]">
                {ann.title}
              </h3>
              <p className="mt-1 text-sm text-[#526058] line-clamp-2">{ann.body}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setForm({
                    id: ann.id,
                    title: ann.title,
                    tag: ann.tag,
                    body: ann.body,
                    authorName: ann.authorName,
                    pinned: ann.pinned,
                  });
                  setShowForm(true);
                }}
                aria-label={`แก้ไขประกาศ ${ann.title}`}
                className="p-1.5 text-[#526058] hover:text-[#1A231E] cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(ann.id)}
                aria-label={`ลบประกาศ ${ann.title}`}
                className="p-1.5 text-[#526058] hover:text-[#883A3A] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
