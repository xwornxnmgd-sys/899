import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import type { PublicGameAccount } from '../lib/gameAuth';
import type { ActiveView } from '../types/portal';

interface TopNavProps {
  siteName: string;
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  user: PublicGameAccount | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'home', label: 'ส่งเรื่อง' },
  { id: 'my-inquiries', label: 'คำขอของฉัน' },
  { id: 'ranks', label: 'ทำเนียบยศ' },
  { id: 'announcements', label: 'ประกาศ' },
  { id: 'admin', label: 'หลังบ้านแอดมิน' },
];

export function TopNav({
  siteName,
  activeView,
  onNavigate,
  user,
  onSignIn,
  onSignOut,
}: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ActiveView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE1DA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-tight text-[#1A231E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded"
        >
          {siteName}
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="เมนูหลัก">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-xs ${
                  active
                    ? 'font-semibold text-[#1A231E] border-[var(--color-accent)]'
                    : 'font-medium text-[#526058] border-transparent hover:text-[#1A231E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <span className="text-xs font-medium text-[#526058] max-w-[140px] truncate">
                {user.gameName}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="ออกจากระบบ"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1A231E] border border-[#DCE1DA] rounded-lg hover:bg-[#F4F5F3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                ออก
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              เข้าสู่ระบบ
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCE1DA] text-[#1A231E] hover:bg-[#F4F5F3] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE1DA] bg-white px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm cursor-pointer ${
                  active
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold'
                    : 'text-[#1A231E] hover:bg-[#F4F5F3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[#DCE1DA]">
            {user ? (
              <div className="flex items-center justify-between px-3 py-1">
                <span className="text-xs text-[#526058] truncate max-w-[200px]">
                  {user.gameName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold text-[#883A3A] px-2 py-1.5 cursor-pointer"
                >
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSignIn();
                  setMobileOpen(false);
                }}
                className="w-full py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] rounded-lg cursor-pointer"
              >
                เข้าสู่ระบบ / ลงทะเบียน
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
