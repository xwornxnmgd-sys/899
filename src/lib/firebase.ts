import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, GoogleAuthProvider, setPersistence } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Auth persistence setup skipped:', err);
});

// Do not force prompt: 'select_account' so already-signed-in Google sessions can enter directly without extra re-verification.
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function extractErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed.error?.includes('Quota exceeded')) {
      return 'โควตาการใช้งานฐานข้อมูลประจำวันเต็มชั่วคราว กรุณาลองใหม่พรุ่งนี้ครับ';
    }
    if (parsed.error?.includes('Missing or insufficient permissions')) {
      return 'ไม่มีสิทธิ์ดำเนินการนี้ กรุณาเข้าสู่ระบบด้วยบัญชีที่ได้รับอนุญาตครับ';
    }
    return parsed.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล';
  } catch {
    if (raw.includes('popup-closed-by-user')) {
      return 'ยกเลิกการเข้าสู่ระบบด้วย Google';
    }
    if (raw.includes('Quota exceeded')) {
      return 'โควตาการใช้งานฐานข้อมูลประจำวันเต็มชั่วคราว กรุณาลองใหม่พรุ่งนี้ครับ';
    }
    return raw || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';
  }
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();
