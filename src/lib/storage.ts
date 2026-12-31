import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import type { Receipt, UserProfileMeta, UserSettings } from '../types/trade';
import { db } from './firebase';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  dailyLossLimitInr: 2500,
  maxExposureInr: 500000,
  maxTradesPerDay: 4,
  coolingOffMinutes: 20,
  aiEnabled: true,
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_META: UserProfileMeta = {
  lastInstrument: 'USD/INR',
  lastLots: 1,
  completedChapters: [],
  checklistItems: [],
  updatedAt: new Date().toISOString(),
};

/**
 * Purges any legacy browser localStorage keys so zero user data stays local.
 * All authenticated user data is stored exclusively in Cloud Firestore.
 */
export function purgeLegacyLocalStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('tradeshield_receipts_v1');
    localStorage.removeItem('tradeshield_settings_v1');
    localStorage.removeItem('tradeshield_meta_v1');
  } catch {
    // Ignore storage access errors
  }
}

export async function fetchUserReceipts(uid: string): Promise<Receipt[]> {
  if (!db) throw new Error('Firestore is not initialized.');
  const q = query(collection(db, 'users', uid, 'receipts'), orderBy('timestamp', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Receipt);
}

export function subscribeUserReceipts(
  uid: string,
  onData: (receipts: Receipt[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'users', uid, 'receipts'), orderBy('timestamp', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as Receipt));
    },
    (err) => onError?.(err),
  );
}

export async function upsertReceipt(uid: string, receipt: Receipt): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  await setDoc(doc(db, 'users', uid, 'receipts', receipt.id), receipt);
}

export async function patchReceipt(
  uid: string,
  receiptId: string,
  updates: Partial<Pick<Receipt, 'outcome' | 'emotion' | 'realizedPnlInr' | 'planFollowed'>>,
): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  await updateDoc(doc(db, 'users', uid, 'receipts', receiptId), updates);
}

export async function removeReceipt(uid: string, receiptId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  await deleteDoc(doc(db, 'users', uid, 'receipts', receiptId));
}

export async function fetchUserSettings(uid: string): Promise<UserSettings> {
  if (!db) throw new Error('Firestore is not initialized.');
  const snap = await getDoc(doc(db, 'users', uid, 'settings', 'preferences'));
  if (!snap.exists()) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<UserSettings>) };
}

export function subscribeUserSettings(
  uid: string,
  onData: (settings: UserSettings) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, 'users', uid, 'settings', 'preferences'),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SETTINGS);
        return;
      }
      onData({ ...DEFAULT_SETTINGS, ...(snap.data() as Partial<UserSettings>) });
    },
    (err) => onError?.(err),
  );
}

export async function saveUserSettings(uid: string, settings: UserSettings): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  const payload = { ...settings, updatedAt: new Date().toISOString() };
  await setDoc(doc(db, 'users', uid, 'settings', 'preferences'), payload);
}

export function subscribeUserMeta(
  uid: string,
  onData: (meta: UserProfileMeta) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  if (!db) return () => {};
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_META);
        return;
      }
      const data = snap.data() as Partial<UserProfileMeta>;
      onData({
        lastInstrument: data.lastInstrument ?? DEFAULT_META.lastInstrument,
        lastLots: typeof data.lastLots === 'number' && data.lastLots > 0 ? data.lastLots : DEFAULT_META.lastLots,
        completedChapters: Array.isArray(data.completedChapters) ? (data.completedChapters as string[]) : [],
        checklistItems: Array.isArray(data.checklistItems) ? (data.checklistItems as number[]) : [],
        updatedAt: data.updatedAt ?? DEFAULT_META.updatedAt,
      });
    },
    (err) => onError?.(err),
  );
}

export async function saveUserMeta(uid: string, meta: Partial<UserProfileMeta>): Promise<void> {
  if (!db) throw new Error('Firestore is not initialized.');
  const payload: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  if (meta.lastInstrument !== undefined) payload.lastInstrument = meta.lastInstrument;
  if (meta.lastLots !== undefined) payload.lastLots = meta.lastLots;
  if (meta.completedChapters !== undefined) payload.completedChapters = meta.completedChapters;
  if (meta.checklistItems !== undefined) payload.checklistItems = meta.checklistItems;
  await setDoc(doc(db, 'users', uid), payload, { merge: true });
}
