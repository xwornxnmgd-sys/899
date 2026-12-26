import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { FIELD_LIMITS } from '../../lib/validation';
import type { InquiryCategory, UnitDivision } from '../../types/portal';

interface AdminCatalogTabProps {
  units: UnitDivision[];
  categories: InquiryCategory[];
  onSaveUnit: (unit: Omit<UnitDivision, 'id'> & { id?: string }) => Promise<void>;
  onDeleteUnit: (id: string) => Promise<void>;
  onSaveCategory: (cat: Omit<InquiryCategory, 'id'> & { id?: string }) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
}

export function AdminCatalogTab({
  units,
  categories,
  onSaveUnit,
  onDeleteUnit,
  onSaveCategory,
  onDeleteCategory,
}: AdminCatalogTabProps) {
  const [unitForm, setUnitForm] = useState({
    id: undefined as string | undefined,
    name: '',
    code: '',
    description: '',
    leadTitle: '',
    sortOrder: 50,
    isActive: true,
  });
  const [showUnitForm, setShowUnitForm] = useState(false);

  const [catForm, setCatForm] = useState({
    id: undefined as string | undefined,
    name: '',
    description: '',
    sortOrder: 50,
    isActive: true,
  });
  const [showCatForm, setShowCatForm] = useState(false);

  const sortedUnits = [...units].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedCats = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-8">
      {/* Units section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1A231E]">
              หน่วย / สังกัดในเกม ({sortedUnits.length})
            </h2>
            <p className="text-xs text-[#526058]">ปรับแต่งชื่อกองพันหรือทีมกิจกรรมที่แสดงในฟอร์ม</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setUnitForm({
                id: undefined,
                name: '',
                code: '',
                description: '',
                leadTitle: '',
                sortOrder: (sortedUnits.length + 1) * 10,
                isActive: true,
              });
              setShowUnitForm(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            เพิ่มหน่วย
          </button>
        </div>

        {showUnitForm && (
          <div className="bg-white border border-[#DCE1DA] rounded-xl p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                maxLength={FIELD_LIMITS.unitName}
                value={unitForm.name}
                onChange={(e) => setUnitForm({ ...unitForm, name: e.target.value })}
                placeholder="ชื่อหน่วย เช่น หน่วยกู้ภัย"
                className="px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
              <input
                type="text"
                maxLength={FIELD_LIMITS.unitCode}
                value={unitForm.code}
                onChange={(e) => setUnitForm({ ...unitForm, code: e.target.value })}
                placeholder="รหัสย่อ เช่น MED"
                className="px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
              <input
                type="text"
                maxLength={FIELD_LIMITS.leadTitle}
                value={unitForm.leadTitle}
                onChange={(e) => setUnitForm({ ...unitForm, leadTitle: e.target.value })}
                placeholder="ตำแหน่งผู้ดูแล เช่น หัวหน้าทีม"
                className="px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
            </div>
            <input
              type="text"
              maxLength={FIELD_LIMITS.unitDescription}
              value={unitForm.description}
              onChange={(e) => setUnitForm({ ...unitForm, description: e.target.value })}
              placeholder="คำอธิบายหน้าที่ในเกม"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
            />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-[#1A231E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={unitForm.isActive}
                  onChange={(e) => setUnitForm({ ...unitForm, isActive: e.target.checked })}
                  className="accent-[var(--color-accent)]"
                />
                เปิดใช้งาน
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowUnitForm(false)}
                  className="px-3 py-1.5 text-xs border border-[#DCE1DA] rounded-lg cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!unitForm.name.trim() || !unitForm.code.trim()) return;
                    await onSaveUnit(unitForm);
                    setShowUnitForm(false);
                  }}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[var(--color-accent)] rounded-lg cursor-pointer"
                >
                  บันทึกหน่วย
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sortedUnits.map((unit) => (
            <div
              key={unit.id}
              className="bg-white border border-[#DCE1DA] rounded-xl p-4 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-sm text-[#1A231E]">
                  {unit.name}{' '}
                  <span className="font-mono-num text-xs text-[#526058]">({unit.code})</span>
                </p>
                <p className="text-xs text-[#526058] mt-1">{unit.description || 'ไม่มีคำอธิบาย'}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setUnitForm({
                      id: unit.id,
                      name: unit.name,
                      code: unit.code,
                      description: unit.description ?? '',
                      leadTitle: unit.leadTitle ?? '',
                      sortOrder: unit.sortOrder,
                      isActive: unit.isActive,
                    });
                    setShowUnitForm(true);
                  }}
                  aria-label={`แก้ไขหน่วย ${unit.name}`}
                  className="p-1.5 text-[#526058] hover:text-[#1A231E] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteUnit(unit.id)}
                  aria-label={`ลบหน่วย ${unit.name}`}
                  className="p-1.5 text-[#526058] hover:text-[#883A3A] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories section */}
      <section className="space-y-4 pt-6 border-t border-[#DCE1DA]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1A231E]">
              หมวดหมู่เรื่องสอบถาม ({sortedCats.length})
            </h2>
            <p className="text-xs text-[#526058]">ตัวเลือกหัวข้อที่ผู้เล่นใช้เลือกในแบบฟอร์มส่งเรื่อง</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCatForm({
                id: undefined,
                name: '',
                description: '',
                sortOrder: (sortedCats.length + 1) * 10,
                isActive: true,
              });
              setShowCatForm(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            เพิ่มหมวดหมู่
          </button>
        </div>

        {showCatForm && (
          <div className="bg-white border border-[#DCE1DA] rounded-xl p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                maxLength={FIELD_LIMITS.categoryName}
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="ชื่อหมวดหมู่ เช่น ขอเข้าทดสอบไมค์"
                className="px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
              <input
                type="text"
                maxLength={FIELD_LIMITS.categoryDescription}
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                placeholder="คำอธิบายสั้นๆ"
                className="px-3 py-2 text-sm rounded-lg border border-[#DCE1DA]"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-[#1A231E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={catForm.isActive}
                  onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })}
                  className="accent-[var(--color-accent)]"
                />
                เปิดใช้งาน
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCatForm(false)}
                  className="px-3 py-1.5 text-xs border border-[#DCE1DA] rounded-lg cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!catForm.name.trim()) return;
                    await onSaveCategory(catForm);
                    setShowCatForm(false);
                  }}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[var(--color-accent)] rounded-lg cursor-pointer"
                >
                  บันทึกหมวดหมู่
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sortedCats.map((cat) => (
            <div
              key={cat.id}
              className="bg-white border border-[#DCE1DA] rounded-xl p-4 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-sm text-[#1A231E]">{cat.name}</p>
                <p className="text-xs text-[#526058] mt-1">{cat.description || 'ไม่มีคำอธิบาย'}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setCatForm({
                      id: cat.id,
                      name: cat.name,
                      description: cat.description ?? '',
                      sortOrder: cat.sortOrder,
                      isActive: cat.isActive,
                    });
                    setShowCatForm(true);
                  }}
                  aria-label={`แก้ไขหมวดหมู่ ${cat.name}`}
                  className="p-1.5 text-[#526058] hover:text-[#1A231E] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  aria-label={`ลบหมวดหมู่ ${cat.name}`}
                  className="p-1.5 text-[#526058] hover:text-[#883A3A] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
