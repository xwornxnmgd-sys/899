import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { BADGE_STYLE_LABELS, RANK_TIER_LABELS } from '../../data/defaults';
import { FIELD_LIMITS, validateRankInput } from '../../lib/validation';
import type { BadgeStyle, MilitaryRank, RankTier } from '../../types/portal';
import { RankInsignia } from '../RankInsignia';

interface AdminRanksTabProps {
  ranks: MilitaryRank[];
  onSaveRank: (rank: Omit<MilitaryRank, 'id'> & { id?: string }) => Promise<void>;
  onDeleteRank: (id: string) => Promise<void>;
}

const EMPTY_RANK = {
  id: undefined as string | undefined,
  name: '',
  shortCode: '',
  tier: 'nco' as RankTier,
  sortOrder: 50,
  badgeStyle: 'chevron' as BadgeStyle,
  description: '',
  permissionsNote: '',
  isActive: true,
};

export function AdminRanksTab({ ranks, onSaveRank, onDeleteRank }: AdminRanksTabProps) {
  const [form, setForm] = useState(EMPTY_RANK);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sorted = [...ranks].sort((a, b) => a.sortOrder - b.sortOrder);

  const startNew = () => {
    const nextOrder = sorted.length > 0 ? Math.max(...sorted.map((r) => r.sortOrder)) + 10 : 10;
    setForm({ ...EMPTY_RANK, sortOrder: Math.min(1000, nextOrder) });
    setError('');
    setShowForm(true);
  };

  const startEdit = (rank: MilitaryRank) => {
    setForm({
      id: rank.id,
      name: rank.name,
      shortCode: rank.shortCode,
      tier: rank.tier,
      sortOrder: rank.sortOrder,
      badgeStyle: rank.badgeStyle,
      description: rank.description ?? '',
      permissionsNote: rank.permissionsNote ?? '',
      isActive: rank.isActive,
    });
    setError('');
    setShowForm(true);
  };

  const handleSave = async () => {
    const validationErr = validateRankInput(form);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSaveRank(form);
      setShowForm(false);
      setForm(EMPTY_RANK);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1A231E]">
            จัดการยศทหารจำลอง ({sorted.length})
          </h2>
          <p className="text-xs text-[#526058]">
            เพิ่ม แก้ไขชื่อยศ สัญลักษณ์บั้ง/ดาว ลำดับยศ หรือปิดการแสดงผลได้ทันที
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          เพิ่มยศใหม่
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-[#1A231E]">
            {form.id ? 'แก้ไขข้อมูลยศ' : 'สร้างยศใหม่'}
          </h3>
          {error && (
            <p className="text-xs text-[#883A3A] bg-[#FBECEC] px-3 py-2 rounded-lg">{error}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#526058] mb-1">ชื่อยศ *</label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.rankName}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="เช่น จ่าสิบตรี"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526058] mb-1">รหัสย่อ *</label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.shortCode}
                value={form.shortCode}
                onChange={(e) => setForm({ ...form, shortCode: e.target.value })}
                placeholder="เช่น SFC"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526058] mb-1">ชั้นยศ</label>
              <select
                value={form.tier}
                onChange={(e) => setForm({ ...form, tier: e.target.value as RankTier })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
              >
                {Object.entries(RANK_TIER_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526058] mb-1">ลำดับ (น้อย→มาก)</label>
              <input
                type="number"
                min={0}
                max={1000}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#526058] mb-1">ลายสัญลักษณ์</label>
              <select
                value={form.badgeStyle}
                onChange={(e) => setForm({ ...form, badgeStyle: e.target.value as BadgeStyle })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white"
              >
                {Object.entries(BADGE_STYLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526058] mb-1">สิทธิ์ในเกม (สั้นๆ)</label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.permissionsNote}
                value={form.permissionsNote}
                onChange={(e) => setForm({ ...form, permissionsNote: e.target.value })}
                placeholder="เช่น ช่วยครูฝึกคุมแถวได้"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#526058] mb-1">คำอธิบายยศ</label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.rankDescription}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="คำอธิบายหน้าที่ในเกมแบบสั้นๆ"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#1A231E] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="w-4 h-4 accent-[var(--color-accent)]"
            />
            เปิดให้ผู้เล่นเลือกและแสดงในทำเนียบยศ
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#ECEEEB]">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-xs font-medium border border-[#DCE1DA] rounded-lg cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] rounded-lg cursor-pointer disabled:opacity-60"
            >
              {saving ? 'กำลังบันทึก...' : 'บันทึกยศ'}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-[#DCE1DA] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[600px]">
          <thead className="border-b border-[#DCE1DA] text-xs text-[#526058] bg-[#F9FAF8]">
            <tr>
              <th className="py-3 px-4 font-medium">ลำดับ</th>
              <th className="py-3 px-4 font-medium">ชื่อยศ</th>
              <th className="py-3 px-4 font-medium">ชั้นยศ</th>
              <th className="py-3 px-4 font-medium">สถานะ</th>
              <th className="py-3 px-4 font-medium text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECEEEB]">
            {sorted.map((rank) => (
              <tr key={rank.id} className="hover:bg-[#F9FAF8]">
                <td className="py-3 px-4 font-mono-num text-xs text-[#526058]">{rank.sortOrder}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <RankInsignia style={rank.badgeStyle} tier={rank.tier} size={24} />
                    <div>
                      <p className="font-medium text-[#1A231E]">{rank.name}</p>
                      <p className="text-xs font-mono-num text-[#526058]">{rank.shortCode}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-[#526058]">{RANK_TIER_LABELS[rank.tier]}</td>
                <td className="py-3 px-4 text-xs">
                  <span className={rank.isActive ? 'text-[#2F6A42] font-medium' : 'text-[#883A3A]'}>
                    {rank.isActive ? 'เปิดใช้งาน' : 'ซ่อนอยู่'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(rank)}
                      aria-label={`แก้ไขยศ ${rank.name}`}
                      className="p-1.5 text-[#526058] hover:text-[#1A231E] rounded-lg hover:bg-[#ECEEEB] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === rank.id ? (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteRank(rank.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 text-xs font-semibold text-white bg-[#883A3A] rounded cursor-pointer"
                        >
                          ลบ
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-1.5 py-1 text-xs text-[#526058] cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(rank.id)}
                        aria-label={`ลบยศ ${rank.name}`}
                        className="p-1.5 text-[#526058] hover:text-[#883A3A] rounded-lg hover:bg-[#FBECEC] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
