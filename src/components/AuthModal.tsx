import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { PublicGameAccount } from '../lib/gameAuth';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  deviceAccount: PublicGameAccount | null;
  initialMode?: 'login' | 'register';
  helperText?: string;
  onLogin: (gameName: string, password: string) => Promise<string | null>;
  onRegister: (input: {
    gameName: string;
    displayName: string;
    password: string;
    confirmPassword: string;
  }) => Promise<string | null>;
}

export function AuthModal({
  open,
  onClose,
  deviceAccount,
  initialMode,
  helperText,
  onLogin,
  onRegister,
}: AuthModalProps) {
  const defaultMode = initialMode ?? (deviceAccount ? 'login' : 'register');
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [gameName, setGameName] = useState(deviceAccount?.gameName ?? '');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const nextMode = initialMode ?? (deviceAccount ? 'login' : 'register');
    setMode(nextMode);
    setGameName(nextMode === 'login' ? deviceAccount?.gameName ?? '' : '');
    setDisplayName('');
    setPassword('');
    setConfirmPassword('');
    setError('');
  }, [open, deviceAccount, initialMode]);

  if (!open) return null;

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
    setPassword('');
    setConfirmPassword('');
    if (next === 'login' && deviceAccount) {
      setGameName(deviceAccount.gameName);
    } else if (next === 'register' && !deviceAccount) {
      setGameName('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const err =
        mode === 'login'
          ? await onLogin(gameName, password)
          : await onRegister({ gameName, displayName, password, confirmPassword });
      if (err) {
        setError(err);
      } else {
        setPassword('');
        setConfirmPassword('');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-auth-title"
      className="fixed inset-0 z-50 bg-[#1A231E]/45 flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full bg-white border border-[#DCE1DA] rounded-xl p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างบัญชีในเกม"
          className="absolute top-4 right-4 p-1.5 text-[#526058] hover:text-[#1A231E] rounded-lg hover:bg-[#F4F5F3] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 id="game-auth-title" className="font-display text-xl font-bold text-[#1A231E] pr-8">
          {mode === 'login' ? 'เข้าสู่ระบบบัญชีในเกม' : 'ลงทะเบียนบัญชีในเกม'}
        </h2>
        <p className="mt-1 text-xs text-[#526058] leading-relaxed">
          {helperText || 'ใช้สำหรับจำลองในเกมเท่านั้น ไม่ต้องใช้ Google หรือ Passkey · จำกัด 1 บัญชีต่อเครื่อง'}
        </p>

        <div className="mt-4 flex items-center gap-1 p-1 bg-[#E9ECE8] rounded-lg">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-[#1A231E] shadow-xs font-semibold'
                : 'text-[#526058] hover:text-[#1A231E]'
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-[#1A231E] shadow-xs font-semibold'
                : 'text-[#526058] hover:text-[#1A231E]'
            }`}
          >
            ลงทะเบียนใหม่
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 px-3.5 py-2.5 text-xs rounded-lg bg-[#FBECEC] border border-[#E5B8B8] text-[#7A2E2E]"
          >
            {error}
          </div>
        )}

        {mode === 'register' && deviceAccount ? (
          <div className="mt-5 space-y-4">
            <div className="p-4 rounded-lg bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/20 text-sm text-[#1A231E] space-y-1">
              <p className="font-semibold">เครื่องนี้ลงทะเบียนบัญชีไว้แล้ว</p>
              <p className="text-xs text-[#526058]">
                บัญชีที่ผูกกับเครื่องนี้คือ <span className="font-semibold text-[#1A231E]">{deviceAccount.gameName}</span> ({deviceAccount.displayName}) — ระบบจำกัด 1 บัญชีต่อเครื่องเพื่อให้แต่ละบัญชีแยกกันชัดเจนครับ
              </p>
            </div>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer"
            >
              ไปหน้าเข้าสู่ระบบ ({deviceAccount.gameName})
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="auth-game-name" className="block text-xs font-medium text-[#1A231E] mb-1">
                ชื่อในเกม Roblox *
              </label>
              <input
                id="auth-game-name"
                type="text"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder="เช่น @TonKhao_RBX"
                autoComplete="username"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-display-name" className="block text-xs font-medium text-[#1A231E] mb-1">
                  ชื่อเล่นในระบบ
                </label>
                <input
                  id="auth-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="เช่น ต้นข้าว (ถ้าไม่กรอกจะใช้ชื่อในเกม)"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-[#1A231E] mb-1">
                รหัสผ่าน (เฉพาะในเกม) *
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'ตั้งรหัสผ่านอย่างน้อย 4 ตัวอักษร' : 'กรอกรหัสผ่านที่ตั้งไว้'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
              />
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-[#1A231E] mb-1">
                    ยืนยันรหัสผ่าน *
                  </label>
                  <input
                    id="auth-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="พิมพ์รหัสผ่านซ้ำอีกครั้ง"
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#DCE1DA] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                  />
                </div>
                <p className="text-xs text-[#526058] bg-[#F4F5F3] border border-[#E4E8E2] rounded-lg px-3 py-2">
                  บัญชีที่ลงทะเบียนใหม่จะเป็นบัญชีผู้เล่นทั่วไปเสมอ ส่วนหน้าหลังบ้านแอดมินต้องใช้รหัสผ่านแอดมินแยกต่างหากครับ
                </p>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] rounded-lg cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'กำลังดำเนินการ...'
                : mode === 'login'
                  ? 'เข้าสู่ระบบ'
                  : 'ลงทะเบียนและเข้าใช้งาน'}
            </button>

            {mode === 'login' && !deviceAccount && (
              <p className="text-center text-xs text-[#526058]">
                ยังไม่มีบัญชีในเครื่องนี้?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  ลงทะเบียนเลย
                </button>
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
