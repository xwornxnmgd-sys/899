import { ExternalLink, Pin } from 'lucide-react';
import { formatThaiDate, isValidUrlOrEmpty, sortAnnouncements } from '../lib/validation';
import type { Announcement, PortalSettings } from '../types/portal';

interface AnnouncementsViewProps {
  announcements: Announcement[];
  settings: PortalSettings;
}

export function AnnouncementsView({ announcements, settings }: AnnouncementsViewProps) {
  const sorted = sortAnnouncements(announcements);
  const validMapUrl = isValidUrlOrEmpty(settings.mapUrl) ? settings.mapUrl?.trim() : '';
  const validDiscordUrl = isValidUrlOrEmpty(settings.discordUrl) ? settings.discordUrl?.trim() : '';

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1A231E]">ประกาศและข่าวสารในแมพ</h1>
          <p className="mt-1 text-sm text-[#526058]">
            อัปเดตตารางกิจกรรม ข่าวสารเซิร์ฟเวอร์ และข้อมูลจากทีมงาน
          </p>
        </div>

        {(validMapUrl || validDiscordUrl) && (
          <div className="flex items-center gap-3 shrink-0">
            {validMapUrl && (
              <a
                href={validMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg whitespace-nowrap shrink-0"
              >
                เข้าแมพ Roblox
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            {validDiscordUrl && (
              <a
                href={validDiscordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1A231E] border border-[#DCE1DA] bg-white hover:bg-[#F4F5F3] rounded-lg whitespace-nowrap shrink-0"
              >
                Discord ชุมชน
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>

      {sorted.length === 0 ? (
        <div className="bg-white border border-[#DCE1DA] rounded-xl p-10 text-center text-sm text-[#526058]">
          ยังไม่มีประกาศในขณะนี้ครับ
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((ann) => (
            <article key={ann.id} className="bg-white border border-[#DCE1DA] rounded-xl p-6">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#526058]">
                {ann.pinned && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-accent)]">
                    <Pin className="w-3 h-3" aria-hidden="true" />
                    ปักหมุด
                  </span>
                )}
                {ann.pinned && <span aria-hidden="true">·</span>}
                <span className="font-medium text-[#1A231E]">{ann.tag}</span>
                <span aria-hidden="true">·</span>
                <span>{ann.authorName}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatThaiDate(ann.createdAt)}</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#1A231E]">
                {ann.title}
              </h2>
              <p className="mt-2 text-sm text-[#526058] whitespace-pre-wrap leading-relaxed">
                {ann.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
