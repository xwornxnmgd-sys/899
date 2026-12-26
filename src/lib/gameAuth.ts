export type GameAccountRole = 'player' | 'admin';

export interface GameAccount {
  id: string;
  gameName: string;
  gameNameKey: string;
  displayName: string;
  role: GameAccountRole;
  deviceId: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicGameAccount {
  id: string;
  gameName: string;
  displayName: string;
  role: GameAccountRole;
  deviceId: string;
  createdAt: string;
}

export interface AuthStateRecord {
  deviceId: string;
  accounts: GameAccount[];
  activeAccountId: string | null;
}

export function normalizeGameName(name: string): string {
  return name.trim().replace(/^@+/, '').toLowerCase();
}

export function toPublicAccount(account: GameAccount): PublicGameAccount {
  return {
    id: account.id,
    gameName: account.gameName,
    displayName: account.displayName,
    role: account.role,
    deviceId: account.deviceId,
    createdAt: account.createdAt,
  };
}

export function generateId(prefix: string): string {
  const random =
    typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

export function generateSalt(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(12);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoded = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function validateRegistrationInput(input: {
  gameName: string;
  displayName: string;
  password: string;
  confirmPassword: string;
}): string | null {
  const cleanGame = input.gameName.trim().replace(/^@+/, '');
  if (!cleanGame) return 'กรุณากรอกชื่อในเกม';
  if (cleanGame.length < 2) return 'ชื่อในเกมต้องมีอย่างน้อย 2 ตัวอักษร';
  if (cleanGame.length > 40) return 'ชื่อในเกมต้องไม่เกิน 40 ตัวอักษร';
  if (input.displayName.trim().length > 60) return 'ชื่อเล่นในระบบต้องไม่เกิน 60 ตัวอักษร';
  if (!input.password) return 'กรุณาตั้งรหัสผ่าน';
  if (input.password.length < 4) return 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร';
  if (input.password.length > 64) return 'รหัสผ่านต้องไม่เกิน 64 ตัวอักษร';
  if (input.password !== input.confirmPassword) return 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน';
  return null;
}

export interface AdminPasscodeRecord {
  salt: string;
  hash: string;
  updatedAt: string;
}

export async function setupAdminPasscode(
  existing: AdminPasscodeRecord | null,
  passcode: string,
  confirmPasscode: string,
): Promise<{ ok: true; record: AdminPasscodeRecord } | { ok: false; error: string }> {
  if (existing) {
    return { ok: false, error: 'ตั้งรหัสผ่านแอดมินไว้แล้ว กรุณาใช้รหัสเดิมเพื่อปลดล็อก' };
  }
  if (!passcode || passcode.length < 6) {
    return { ok: false, error: 'รหัสผ่านแอดมินต้องมีอย่างน้อย 6 ตัวอักษร' };
  }
  if (passcode.length > 64) {
    return { ok: false, error: 'รหัสผ่านแอดมินต้องไม่เกิน 64 ตัวอักษร' };
  }
  if (passcode !== confirmPasscode) {
    return { ok: false, error: 'รหัสผ่านแอดมินทั้งสองช่องไม่ตรงกัน' };
  }
  const salt = generateSalt();
  const hash = await hashPassword(passcode, salt);
  return {
    ok: true,
    record: { salt, hash, updatedAt: new Date().toISOString() },
  };
}

export async function verifyAdminPasscode(
  record: AdminPasscodeRecord | null,
  passcode: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!record) {
    return { ok: false, error: 'ยังไม่ได้ตั้งรหัสผ่านแอดมิน' };
  }
  if (!passcode) {
    return { ok: false, error: 'กรุณากรอกรหัสผ่านแอดมิน' };
  }
  const candidate = await hashPassword(passcode, record.salt);
  if (candidate !== record.hash) {
    return { ok: false, error: 'รหัสผ่านแอดมินไม่ถูกต้อง' };
  }
  return { ok: true };
}

export async function changeAdminPasscode(
  record: AdminPasscodeRecord | null,
  oldPasscode: string,
  newPasscode: string,
  confirmPasscode: string,
): Promise<{ ok: true; record: AdminPasscodeRecord } | { ok: false; error: string }> {
  const verified = await verifyAdminPasscode(record, oldPasscode);
  if (!verified.ok) return { ok: false, error: 'รหัสผ่านแอดมินเดิมไม่ถูกต้อง' };
  if (!newPasscode || newPasscode.length < 6) {
    return { ok: false, error: 'รหัสผ่านแอดมินใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' };
  }
  if (newPasscode !== confirmPasscode) {
    return { ok: false, error: 'รหัสผ่านแอดมินใหม่ทั้งสองช่องไม่ตรงกัน' };
  }
  const salt = generateSalt();
  const hash = await hashPassword(newPasscode, salt);
  return {
    ok: true,
    record: { salt, hash, updatedAt: new Date().toISOString() },
  };
}

export function getDeviceAccount(state: AuthStateRecord): GameAccount | null {
  return state.accounts.find((acc) => acc.deviceId === state.deviceId) ?? null;
}

export async function registerGameAccount(
  state: AuthStateRecord,
  input: {
    gameName: string;
    displayName: string;
    password: string;
    confirmPassword: string;
  },
): Promise<{ ok: true; nextState: AuthStateRecord; account: GameAccount } | { ok: false; error: string }> {
  const validationErr = validateRegistrationInput(input);
  if (validationErr) return { ok: false, error: validationErr };

  const existingOnDevice = getDeviceAccount(state);
  if (existingOnDevice) {
    return {
      ok: false,
      error: `เครื่องนี้ลงทะเบียนบัญชีไว้แล้ว (${existingOnDevice.gameName}) จำกัด 1 บัญชีต่อเครื่องครับ`,
    };
  }

  const cleanGame = input.gameName.trim().replace(/^@+/, '');
  const key = normalizeGameName(cleanGame);
  if (state.accounts.some((acc) => acc.gameNameKey === key)) {
    return { ok: false, error: 'ชื่อในเกมนี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่นหรือกดเข้าสู่ระบบ' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(input.password, salt);
  // Public registration always creates a normal player account; admin access requires the separate admin passcode.
  const account: GameAccount = {
    id: generateId('acc'),
    gameName: cleanGame,
    gameNameKey: key,
    displayName: input.displayName.trim() || cleanGame,
    role: 'player',
    deviceId: state.deviceId,
    passwordSalt: salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    account,
    nextState: {
      ...state,
      accounts: [...state.accounts, account],
      activeAccountId: account.id,
    },
  };
}

export async function loginGameAccount(
  state: AuthStateRecord,
  gameName: string,
  password: string,
): Promise<{ ok: true; nextState: AuthStateRecord; account: GameAccount } | { ok: false; error: string }> {
  const key = normalizeGameName(gameName);
  if (!key) return { ok: false, error: 'กรุณากรอกชื่อในเกม' };
  if (!password) return { ok: false, error: 'กรุณากรอกรหัสผ่าน' };

  const account = state.accounts.find((acc) => acc.gameNameKey === key);
  if (!account) {
    return { ok: false, error: 'ไม่พบบัญชีชื่อในเกมนี้ กรุณาลงทะเบียนก่อนเข้าสู่ระบบ' };
  }

  if (account.deviceId !== state.deviceId) {
    return { ok: false, error: 'บัญชีนี้ถูกผูกไว้กับเครื่องอื่น (จำกัด 1 บัญชีต่อเครื่อง)' };
  }

  const candidateHash = await hashPassword(password, account.passwordSalt);
  if (candidateHash !== account.passwordHash) {
    return { ok: false, error: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' };
  }

  return {
    ok: true,
    account,
    nextState: {
      ...state,
      activeAccountId: account.id,
    },
  };
}

export async function resetDeviceAccount(
  state: AuthStateRecord,
  password: string,
): Promise<{ ok: true; nextState: AuthStateRecord; removedId: string } | { ok: false; error: string }> {
  const account = getDeviceAccount(state);
  if (!account) {
    return { ok: false, error: 'ยังไม่มีบัญชีที่ลงทะเบียนในเครื่องนี้' };
  }
  const candidateHash = await hashPassword(password, account.passwordSalt);
  if (candidateHash !== account.passwordHash) {
    return { ok: false, error: 'รหัสผ่านไม่ถูกต้อง ไม่สามารถรีเซ็ตบัญชีได้' };
  }
  return {
    ok: true,
    removedId: account.id,
    nextState: {
      ...state,
      accounts: state.accounts.filter((a) => a.id !== account.id),
      activeAccountId: state.activeAccountId === account.id ? null : state.activeAccountId,
    },
  };
}
