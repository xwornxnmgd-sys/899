import { useState } from 'react';
import { Shield } from 'lucide-react';
import { PORTAL_IMAGES, RANK_TIER_LABELS } from '../data/defaults';
import { filterRanks } from '../lib/validation';
import type { MilitaryRank, RankTier, UnitDivision } from '../types/portal';
import { RankInsignia } from './RankInsignia';

interface RanksDirectoryViewProps {
  ranks: MilitaryRank[];
  units: UnitDivision[];
  onSelectRankToApply: (rankId: string) => void;
}

export function RanksDirectoryView({
  ranks,
  units,
  onSelectRankToApply,
}: RanksDirectoryViewProps) {
  const [tierFilter, setTierFilter] = useState<RankTier | 'all'>('all');
  const [searchText, setSearchText] = useState('');

  const filteredRanks = filterRanks(ranks, searchText, tierFilter, true);
  const activeUnits = units.filter((u) => u.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A231E]">ทำเนียบยศและหน่วยในเกม</h1>
          <p className="mt-1 text-sm text-[#526058]">
            รายชื่อยศทั้งหมดสำหรับจำลองบทบาทในเกม Roblox แอดมินสามารถเพิ่ม ลบ หรือแก้ไขชื่อได้จากหลังบ้าน
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#E9ECE8] rounded-lg overflow-x-auto">
          {(['all', 'enlisted', 'nco', 'officer', 'command'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tierFilter === tier
                  ? 'bg-white text-[#1A231E] shadow-xs'
                  : 'text-[#526058] hover:text-[#1A231E]'
              }`}
            >
              {tier === 'all' ? 'ทุกชั้นยศ' : RANK_TIER_LABELS[tier]}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="ค้นหาชื่อยศหรือรหัสย่อ เช่น ร้อยตรี, SGT"
          aria-label="ค้นหายศในเกม"
          className="px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] bg-white text-[#1A231E] md:w-72 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
        />
      </div>

      {/* Rank Grid */}
      {filteredRanks.length === 0 ? (
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-10 text-center text-sm text-[#526058]">
          ไม่พบยศที่ตรงกับคำค้นหาครับ
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRanks.map((rank) => (
            <article
              key={rank.id}
              className="bg-white border border-[#DCE1DA] rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <RankInsignia style={rank.badgeStyle} tier={rank.tier} />
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-semibold text-[#1A231E] truncate">
                        {rank.name}
                      </h2>
                      <p className="text-xs text-[#526058]">
                        <span className="font-mono-num">{rank.shortCode}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{RANK_TIER_LABELS[rank.tier]}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono-num text-[#526058] shrink-0">
                    #{rank.sortOrder}
                  </span>
                </div>
                {rank.description && (
                  <p className="mt-3 text-sm text-[#526058] leading-relaxed">{rank.description}</p>
                )}
              </div>

              <div className="pt-3 border-t border-[#ECEEEB] flex items-center justify-between gap-2">
                <span className="text-xs text-[#526058] truncate">
                  {rank.permissionsNote || 'บทบาทสมมติในเกม'}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectRankToApply(rank.id)}
                  className="text-xs font-semibold text-[var(--color-accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ใช้ยศนี้ส่งเรื่อง →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Units showcase */}
      <div className="space-y-5 pt-4 border-t border-[#DCE1DA]">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A231E]">หน่วยและสังกัดในค่าย</h2>
          <p className="mt-1 text-sm text-[#526058]">
            เลือกเข้าสังกัดตามสไตล์การเล่นที่ชอบ ทั้งสายฝึก สายอีเวนต์ และสายดูแลเซิร์ฟเวอร์
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-[#DCE1DA] rounded-xl overflow-hidden">
            <div className="aspect-[16/9] bg-[#E8EFE9] relative overflow-hidden">
              <img
                src={PORTAL_IMAGES.academyCard}
                alt="สนามฝึกด่านอุปสรรคจำลองสไตล์ Roblox"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5">
              <p className="text-xs text-[#526058]">พื้นที่กิจกรรม · กองพันฝึกหัด</p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#1A231E]">
                ลานฝึกด่านและเดินแถวสำหรับผู้เล่นใหม่
              </h3>
            </div>
          </div>

          <div className="bg-white border border-[#DCE1DA] rounded-xl overflow-hidden">
            <div className="aspect-[16/9] bg-[#E6EDF4] relative overflow-hidden">
              <img
                src={PORTAL_IMAGES.commandCard}
                alt="ห้องวางแผนกิจกรรมจำลองสไตล์ Roblox"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5">
              <p className="text-xs text-[#526058]">พื้นที่วางแผน · กองอำนวยการ</p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#1A231E]">
                ห้องประชุมทีมงานและจัดตารางอีเวนต์ประจำสัปดาห์
              </h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {activeUnits.map((unit) => (
            <div key={unit.id} className="bg-white border border-[#DCE1DA] rounded-xl p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-[#1A231E]">{unit.name}</h3>
                </div>
                <span className="text-xs font-mono-num text-[#526058]">{unit.code}</span>
              </div>
              {unit.description && (
                <p className="mt-2 text-sm text-[#526058] leading-relaxed">{unit.description}</p>
              )}
              {unit.leadTitle && (
                <p className="mt-3 text-xs text-[#526058]">ผู้ประสานงาน: {unit.leadTitle}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
