import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPanel } from './components/admin/AdminPanel';
import { AnnouncementsView } from './components/AnnouncementsView';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InquiryFormSection } from './components/InquiryFormSection';
import { MyInquiriesView } from './components/MyInquiriesView';
import { RanksDirectoryView } from './components/RanksDirectoryView';
import { TopNav } from './components/TopNav';
import { PORTAL_IMAGES } from './data/defaults';
import {
  changeAdminPasscode,
  generateId,
  getDeviceAccount,
  loginGameAccount,
  registerGameAccount,
  resetDeviceAccount,
  setupAdminPasscode,
  toPublicAccount,
  verifyAdminPasscode,
  type AdminPasscodeRecord,
  type AuthStateRecord,
} from './lib/gameAuth';
import {
  buildInquiryRecord,
  loadAdminPasscode,
  loadAuthState,
  loadPortalSnapshot,
  persistAnnouncements,
  persistCategories,
  persistInquiries,
  persistRanks,
  persistSettings,
  persistUnits,
  resetCatalogToDefaults,
  saveAdminPasscode,
  saveAuthState,
} from './lib/localPortalStore';
import { cleanString, FIELD_LIMITS, sortAnnouncements } from './lib/validation';
import type {
  AccentTheme,
  ActiveView,
  Announcement,
  Inquiry,
  InquiryCategory,
  InquiryDraft,
  InquiryPriority,
  InquiryStatus,
  MilitaryRank,
  PortalSettings,
  UnitDivision,
} from './types/portal';

const EMPTY_DRAFT: InquiryDraft = {
  playerName: '',
  robloxName: '',
  discordHandle: '',
  rankId: '',
  unitId: '',
  categoryId: '',
  subject: '',
  details: '',
};

function AppContent() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [authState, setAuthState] = useState<AuthStateRecord>(() => loadAuthState());
  const [adminPasscode, setAdminPasscode] = useState<AdminPasscodeRecord | null>(() => loadAdminPasscode());
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalHint, setAuthModalHint] = useState<string | undefined>(undefined);

  const [snapshot, setSnapshot] = useState(() => loadPortalSnapshot());
  const [accentOverride, setAccentOverride] = useState<AccentTheme | null>(null);
  const [draft, setDraft] = useState<InquiryDraft>(EMPTY_DRAFT);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  const notify = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  }, []);

  const activeAccountRaw = useMemo(
    () => authState.accounts.find((a) => a.id === authState.activeAccountId) ?? null,
    [authState],
  );
  const activeAccount = useMemo(
    () => (activeAccountRaw ? toPublicAccount(activeAccountRaw) : null),
    [activeAccountRaw],
  );
  const deviceAccountRaw = useMemo(() => getDeviceAccount(authState), [authState]);
  const deviceAccount = useMemo(
    () => (deviceAccountRaw ? toPublicAccount(deviceAccountRaw) : null),
    [deviceAccountRaw],
  );
  const isAdmin = adminUnlocked;

  useEffect(() => {
    if (activeAccount) {
      setDraft((prev) => ({
        ...prev,
        playerName: prev.playerName || activeAccount.displayName,
        robloxName: prev.robloxName || activeAccount.gameName,
      }));
    }
  }, [activeAccount]);

  const updateAuthState = useCallback((next: AuthStateRecord) => {
    saveAuthState(next);
    setAuthState(next);
  }, []);

  const openAuthModal = (hint?: string) => {
    setAuthModalHint(hint);
    setAuthModalOpen(true);
  };

  const handleLogin = async (gameName: string, password: string): Promise<string | null> => {
    const res = await loginGameAccount(authState, gameName, password);
    if (!res.ok) return res.error;
    updateAuthState(res.nextState);
    notify(`เข้าสู่ระบบบัญชี ${res.account.gameName} สำเร็จครับ`);
    return null;
  };

  const handleRegister = async (input: {
    gameName: string;
    displayName: string;
    password: string;
    confirmPassword: string;
  }): Promise<string | null> => {
    const res = await registerGameAccount(authState, input);
    if (!res.ok) return res.error;
    updateAuthState(res.nextState);
    notify(`ลงทะเบียนบัญชีผู้เล่น ${res.account.gameName} และผูกกับเครื่องนี้แล้วครับ`);
    return null;
  };

  const handleSignOut = () => {
    updateAuthState({ ...authState, activeAccountId: null });
    setAdminUnlocked(false);
    notify('ออกจากระบบแล้วครับ');
  };

  const handleSetupAdminPasscode = async (
    passcode: string,
    confirmPasscode: string,
  ): Promise<string | null> => {
    const res = await setupAdminPasscode(adminPasscode, passcode, confirmPasscode);
    if (!res.ok) return res.error;
    saveAdminPasscode(res.record);
    setAdminPasscode(res.record);
    setAdminUnlocked(true);
    notify('ตั้งรหัสผ่านแอดมินและปลดล็อกหลังบ้านแล้วครับ');
    return null;
  };

  const handleUnlockAdmin = async (passcode: string): Promise<string | null> => {
    const res = await verifyAdminPasscode(adminPasscode, passcode);
    if (!res.ok) return res.error;
    setAdminUnlocked(true);
    notify('ปลดล็อกหลังบ้านแอดมินเรียบร้อยครับ');
    return null;
  };

  const handleLockAdmin = () => {
    setAdminUnlocked(false);
    notify('ล็อกหลังบ้านแอดมินแล้วครับ');
  };

  const handleChangeAdminPasscode = async (
    oldPasscode: string,
    newPasscode: string,
    confirmPasscode: string,
  ): Promise<string | null> => {
    const res = await changeAdminPasscode(adminPasscode, oldPasscode, newPasscode, confirmPasscode);
    if (!res.ok) return res.error;
    saveAdminPasscode(res.record);
    setAdminPasscode(res.record);
    notify('เปลี่ยนรหัสผ่านแอดมินแล้วครับ');
    return null;
  };

  const handleResetDeviceAccount = async (password: string): Promise<string | null> => {
    const res = await resetDeviceAccount(authState, password);
    if (!res.ok) return res.error;
    updateAuthState(res.nextState);
    setAdminUnlocked(false);
    notify('รีเซ็ตการผูกบัญชีผู้เล่นในเครื่องนี้แล้ว สามารถลงทะเบียนใหม่ได้เลยครับ');
    return null;
  };

  const handleSubmitInquiry = async (submittedDraft: InquiryDraft) => {
    if (!activeAccount) {
      openAuthModal('กรุณาลงทะเบียนหรือเข้าสู่ระบบด้วยชื่อในเกมก่อนส่งเรื่องครับ');
      return;
    }
    const record = buildInquiryRecord(
      activeAccount.id,
      submittedDraft,
      snapshot.ranks,
      snapshot.units,
      snapshot.categories,
    );
    const nextInquiries = persistInquiries([record, ...snapshot.inquiries]);
    setSnapshot((prev) => ({ ...prev, inquiries: nextInquiries }));
    setDraft((prev) => ({
      ...EMPTY_DRAFT,
      playerName: prev.playerName,
      robloxName: prev.robloxName,
    }));
    notify('บันทึกคำขอของคุณเรียบร้อยแล้วครับ');
  };

  const handleDeleteInquiry = async (id: string) => {
    const next = persistInquiries(snapshot.inquiries.filter((i) => i.id !== id));
    setSnapshot((prev) => ({ ...prev, inquiries: next }));
    notify('ลบคำขอแล้วครับ');
  };

  const handleUpdateInquiry = async (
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
  ) => {
    const next = persistInquiries(
      snapshot.inquiries.map((item) =>
        item.id === id
          ? {
              ...item,
              status: updates.status,
              priority: updates.priority,
              adminReply: cleanString(updates.adminReply, FIELD_LIMITS.adminReply),
              adminNote: cleanString(updates.adminNote, FIELD_LIMITS.adminNote),
              rankId: updates.rankId ?? item.rankId,
              rankName: updates.rankName ?? item.rankName,
              unitId: updates.unitId ?? item.unitId,
              unitName: updates.unitName ?? item.unitName,
              categoryId: updates.categoryId ?? item.categoryId,
              categoryName: updates.categoryName ?? item.categoryName,
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
    setSnapshot((prev) => ({ ...prev, inquiries: next }));
    notify('บันทึกการอัปเดตคำขอเรียบร้อยครับ');
  };

  const handleSaveRank = async (rank: Omit<MilitaryRank, 'id'> & { id?: string }) => {
    const now = new Date().toISOString();
    const record: MilitaryRank = {
      id: rank.id || generateId('rank'),
      name: cleanString(rank.name, FIELD_LIMITS.rankName),
      shortCode: cleanString(rank.shortCode, FIELD_LIMITS.shortCode).toUpperCase(),
      tier: rank.tier,
      sortOrder: Math.max(0, Math.min(1000, Math.round(rank.sortOrder))),
      badgeStyle: rank.badgeStyle,
      description: cleanString(rank.description, FIELD_LIMITS.rankDescription),
      permissionsNote: cleanString(rank.permissionsNote, FIELD_LIMITS.permissionsNote),
      isActive: Boolean(rank.isActive),
      updatedAt: now,
    };
    const exists = snapshot.ranks.some((r) => r.id === record.id);
    const next = persistRanks(
      exists
        ? snapshot.ranks.map((r) => (r.id === record.id ? record : r))
        : [...snapshot.ranks, record],
    );
    setSnapshot((prev) => ({ ...prev, ranks: next }));
    notify('บันทึกข้อมูลยศแล้วครับ');
  };

  const handleDeleteRank = async (id: string) => {
    const next = persistRanks(snapshot.ranks.filter((r) => r.id !== id));
    setSnapshot((prev) => ({ ...prev, ranks: next }));
    notify('ลบยศเรียบร้อยครับ');
  };

  const handleSaveUnit = async (unit: Omit<UnitDivision, 'id'> & { id?: string }) => {
    const now = new Date().toISOString();
    const record: UnitDivision = {
      id: unit.id || generateId('unit'),
      name: cleanString(unit.name, FIELD_LIMITS.unitName),
      code: cleanString(unit.code, FIELD_LIMITS.unitCode).toUpperCase(),
      description: cleanString(unit.description, FIELD_LIMITS.unitDescription),
      leadTitle: cleanString(unit.leadTitle, FIELD_LIMITS.leadTitle),
      sortOrder: Math.max(0, Math.min(1000, Math.round(unit.sortOrder))),
      isActive: Boolean(unit.isActive),
      updatedAt: now,
    };
    const exists = snapshot.units.some((u) => u.id === record.id);
    const next = persistUnits(
      exists
        ? snapshot.units.map((u) => (u.id === record.id ? record : u))
        : [...snapshot.units, record],
    );
    setSnapshot((prev) => ({ ...prev, units: next }));
    notify('บันทึกข้อมูลหน่วยแล้วครับ');
  };

  const handleDeleteUnit = async (id: string) => {
    const next = persistUnits(snapshot.units.filter((u) => u.id !== id));
    setSnapshot((prev) => ({ ...prev, units: next }));
    notify('ลบหน่วยแล้วครับ');
  };

  const handleSaveCategory = async (cat: Omit<InquiryCategory, 'id'> & { id?: string }) => {
    const now = new Date().toISOString();
    const record: InquiryCategory = {
      id: cat.id || generateId('cat'),
      name: cleanString(cat.name, FIELD_LIMITS.categoryName),
      description: cleanString(cat.description, FIELD_LIMITS.categoryDescription),
      sortOrder: Math.max(0, Math.min(1000, Math.round(cat.sortOrder))),
      isActive: Boolean(cat.isActive),
      updatedAt: now,
    };
    const exists = snapshot.categories.some((c) => c.id === record.id);
    const next = persistCategories(
      exists
        ? snapshot.categories.map((c) => (c.id === record.id ? record : c))
        : [...snapshot.categories, record],
    );
    setSnapshot((prev) => ({ ...prev, categories: next }));
    notify('บันทึกหมวดหมู่แล้วครับ');
  };

  const handleDeleteCategory = async (id: string) => {
    const next = persistCategories(snapshot.categories.filter((c) => c.id !== id));
    setSnapshot((prev) => ({ ...prev, categories: next }));
    notify('ลบหมวดหมู่แล้วครับ');
  };

  const handleSaveAnnouncement = async (ann: Omit<Announcement, 'id'> & { id?: string }) => {
    const now = new Date().toISOString();
    const existing = ann.id ? snapshot.announcements.find((a) => a.id === ann.id) : undefined;
    const record: Announcement = {
      id: ann.id || generateId('ann'),
      title: cleanString(ann.title, FIELD_LIMITS.announcementTitle),
      body: cleanString(ann.body, FIELD_LIMITS.announcementBody),
      tag: cleanString(ann.tag, FIELD_LIMITS.announcementTag) || 'แจ้งเพื่อทราบ',
      pinned: Boolean(ann.pinned),
      authorName: cleanString(ann.authorName, FIELD_LIMITS.authorName) || 'แอดมิน',
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const next = persistAnnouncements(
      existing
        ? snapshot.announcements.map((a) => (a.id === record.id ? record : a))
        : [record, ...snapshot.announcements],
    );
    setSnapshot((prev) => ({ ...prev, announcements: next }));
    notify('บันทึกประกาศแล้วครับ');
  };

  const handleDeleteAnnouncement = async (id: string) => {
    const next = persistAnnouncements(snapshot.announcements.filter((a) => a.id !== id));
    setSnapshot((prev) => ({ ...prev, announcements: next }));
    notify('ลบประกาศแล้วครับ');
  };

  const handleSaveSettings = async (nextSettings: PortalSettings) => {
    const saved = persistSettings(nextSettings);
    setSnapshot((prev) => ({ ...prev, settings: saved }));
    setAccentOverride(null);
    notify('บันทึกการตั้งค่าหน้าเว็บทั้งหมดแล้วครับ');
  };

  const handleResetCatalogDefaults = () => {
    const fresh = resetCatalogToDefaults();
    setSnapshot(fresh);
    setAccentOverride(null);
    notify('คืนค่าเริ่มต้นทั้งหมดเรียบร้อยแล้วครับ');
  };

  const { settings, ranks, units, categories, announcements, inquiries } = snapshot;
  const myInquiries = useMemo(
    () => (activeAccount ? inquiries.filter((item) => item.userId === activeAccount.id) : []),
    [inquiries, activeAccount],
  );
  const activeAccent = accentOverride ?? settings.accentTheme;
  const pinnedAnnouncement = sortAnnouncements(announcements)[0];
  const activeRankCount = ranks.filter((r) => r.isActive).length;
  const activeUnitCount = units.filter((u) => u.isActive).length;

  return (
    <div data-accent={activeAccent} className="min-h-screen flex flex-col bg-[#F4F5F3] text-[#1A231E]">
      <TopNav
        siteName={settings.siteName}
        activeView={activeView}
        onNavigate={setActiveView}
        user={activeAccount}
        onSignIn={() => openAuthModal()}
        onSignOut={handleSignOut}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-md border ${
            toast.tone === 'ok'
              ? 'bg-white border-[#DCE1DA] text-[#1A231E]'
              : 'bg-[#FBECEC] border-[#E5B8B8] text-[#7A2E2E]'
          }`}
        >
          {toast.text}
        </div>
      )}

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        deviceAccount={deviceAccount}
        helperText={authModalHint}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {activeView === 'home' && (
          <>
            {/* Hero split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#DCE1DA] rounded-xl p-6 sm:p-8">
                <div>
                  <p className="text-xs font-medium text-[#526058]">
                    {settings.mapName} · ระบบจำลองสำหรับเล่นเกม Roblox
                  </p>
                  <h1
                    className="mt-3 font-display font-bold text-[#1A231E] leading-[1.22]"
                    style={{ fontSize: 'clamp(1.75rem, 2.9vw, 2.45rem)', textWrap: 'balance' }}
                  >
                    {settings.heroTitle}
                  </h1>
                  <p className="mt-4 text-sm sm:text-base text-[#526058] leading-relaxed">
                    {settings.heroSubtitle}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#ECEEEB] space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#inquiry-form"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      กรอกเรื่องสอบถาม
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveView('ranks')}
                      className="px-5 py-2.5 text-sm font-medium text-[#1A231E] border border-[#DCE1DA] hover:bg-[#F4F5F3] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ดูทำเนียบยศ ({activeRankCount})
                    </button>
                  </div>
                  <p className="text-xs text-[#526058]">{settings.disclaimerText}</p>
                </div>
              </div>

              <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-[#DCE1DA] bg-[#E8EFE9] min-h-[260px]">
                <img
                  src={PORTAL_IMAGES.heroBase}
                  alt="ค่ายฝึกทหารจำลองสไตล์เกม Roblox"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {pinnedAnnouncement && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 sm:p-6 text-white">
                    <p className="text-xs text-white/90">
                      ประกาศล่าสุด · {pinnedAnnouncement.tag}
                    </p>
                    <p className="mt-1 font-display text-base sm:text-lg font-semibold leading-snug">
                      {pinnedAnnouncement.title}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Compact summary strip */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#DCE1DA] rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#526058]">ยศที่เปิดใช้งาน</p>
                  <p className="font-display text-xl font-bold text-[#1A231E] tabular-nums">
                    {activeRankCount} ระดับ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('ranks')}
                  className="text-xs font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  ดูทั้งหมด
                </button>
              </div>
              <div className="bg-white border border-[#DCE1DA] rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#526058]">หน่วยและสังกัด</p>
                  <p className="font-display text-xl font-bold text-[#1A231E] tabular-nums">
                    {activeUnitCount} หน่วย
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('ranks')}
                  className="text-xs font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  ดูรายละเอียด
                </button>
              </div>
              <div className="bg-white border border-[#DCE1DA] rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#526058]">ประกาศจากทีมงาน</p>
                  <p className="font-display text-xl font-bold text-[#1A231E] tabular-nums">
                    {announcements.length} เรื่อง
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('announcements')}
                  className="text-xs font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  อ่านประกาศ
                </button>
              </div>
            </section>

            {settings.welcomeNotice && (
              <div className="bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/20 rounded-xl px-5 py-3.5 text-sm text-[#1A231E]">
                {settings.welcomeNotice}
              </div>
            )}

            <InquiryFormSection
              settings={settings}
              ranks={ranks}
              units={units}
              categories={categories}
              draft={draft}
              onDraftChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
              user={activeAccount}
              onRequireSignIn={() =>
                openAuthModal('ข้อมูลที่คุณกรอกยังอยู่ครบครับ กรุณาลงทะเบียนหรือเข้าสู่ระบบด้วยชื่อในเกมก่อนส่งเรื่อง')
              }
              onSubmitInquiry={handleSubmitInquiry}
              onGoToMyInquiries={() => setActiveView('my-inquiries')}
            />
          </>
        )}

        {activeView === 'my-inquiries' && (
          <MyInquiriesView
            user={activeAccount}
            onSignIn={() => openAuthModal()}
            items={myInquiries}
            loading={false}
            onDelete={handleDeleteInquiry}
            onGoToForm={() => setActiveView('home')}
          />
        )}

        {activeView === 'ranks' && (
          <RanksDirectoryView
            ranks={ranks}
            units={units}
            onSelectRankToApply={(rankId) => {
              setDraft((prev) => ({ ...prev, rankId }));
              setActiveView('home');
              setTimeout(() => {
                document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
          />
        )}

        {activeView === 'announcements' && (
          <AnnouncementsView announcements={announcements} settings={settings} />
        )}

        {activeView === 'admin' && (
          <AdminPanel
            user={activeAccount}
            deviceAccount={deviceAccount}
            isAdmin={isAdmin}
            hasAdminPasscode={adminPasscode !== null}
            onSetupAdminPasscode={handleSetupAdminPasscode}
            onUnlockAdmin={handleUnlockAdmin}
            onLockAdmin={handleLockAdmin}
            onChangeAdminPasscode={handleChangeAdminPasscode}
            onResetDeviceAccount={handleResetDeviceAccount}
            settings={settings}
            ranks={ranks}
            units={units}
            categories={categories}
            announcements={announcements}
            inquiries={inquiries}
            onRefreshInquiries={() => setSnapshot(loadPortalSnapshot())}
            onUpdateInquiry={handleUpdateInquiry}
            onDeleteInquiry={handleDeleteInquiry}
            onSaveRank={handleSaveRank}
            onDeleteRank={handleDeleteRank}
            onSaveUnit={handleSaveUnit}
            onDeleteUnit={handleDeleteUnit}
            onSaveCategory={handleSaveCategory}
            onDeleteCategory={handleDeleteCategory}
            onSaveAnnouncement={handleSaveAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            onSaveSettings={handleSaveSettings}
            onResetCatalogDefaults={handleResetCatalogDefaults}
            onPreviewAccent={setAccentOverride}
          />
        )}
      </main>

      <footer className="border-t border-[#DCE1DA] bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#526058]">
          <p>{settings.footerNote || settings.disclaimerText}</p>
          <p>{settings.mapName}</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
