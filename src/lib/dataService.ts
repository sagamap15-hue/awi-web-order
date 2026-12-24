import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { CategoryId, Product, VariantGroup } from '../data/products';
import { generateLoycaCode } from '../utils/format';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
  storage,
} from './firebase';

// =========================================================================
// TYPES
// =========================================================================

export interface ProductDoc extends Product {
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ProofType = 'tf' | 'login';

export interface ProofItem {
  id: string;
  type: ProofType;
  title: string;
  appName?: string;
  caption?: string;
  imageUrl: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StampEntry {
  id: string;
  note: string;
  createdBy?: string;
  created_at: string;
}

export interface LoycaCard {
  id: string;
  code: string;
  username: string;
  display_name: string;
  stampCount: number;
  created_at: string;
  stamps: StampEntry[];
  redeemed_rewards: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  app_name: string;
  rating: number;
  message: string;
  is_anonymous: boolean;
  status: 'pending' | 'approved';
  created_at: string;
}

// =========================================================================
// HELPERS
// =========================================================================

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
    return new Date((val as { seconds: number }).seconds * 1000).toISOString();
  }
  return new Date().toISOString();
}

export function slugifyProductId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || `app-${Date.now().toString(36)}`;
}

function sanitizeGroups(groups: VariantGroup[]): VariantGroup[] {
  return groups
    .slice(0, 15)
    .map((g) => ({
      name: g.name.trim().slice(0, 100) || 'Varian',
      items: g.items
        .slice(0, 40)
        .filter((it) => it.duration.trim().length > 0)
        .map((it) => ({
          duration: it.duration.trim().slice(0, 80),
          priceK: Math.min(10000, Math.max(0, Number(it.priceK) || 0)),
        })),
    }))
    .filter((g) => g.name.length > 0);
}

function mapProductDoc(id: string, data: Record<string, unknown>): ProductDoc {
  return {
    id: typeof data.id === 'string' ? data.id : id,
    name: typeof data.name === 'string' ? data.name : id,
    category: (data.category as CategoryId) || 'other',
    note: typeof data.note === 'string' && data.note.trim() ? data.note : undefined,
    askAdmin: data.askAdmin === true,
    rotation: typeof data.rotation === 'number' ? data.rotation : 0,
    washiColor:
      data.washiColor === 'cream' || data.washiColor === 'mint' ? data.washiColor : 'pink',
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
    groups: Array.isArray(data.groups) ? (data.groups as VariantGroup[]) : [],
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

function mapProofDoc(id: string, data: Record<string, unknown>): ProofItem {
  return {
    id,
    type: data.type === 'login' ? 'login' : 'tf',
    title: typeof data.title === 'string' ? data.title : 'Proof Order',
    appName: typeof data.appName === 'string' && data.appName.trim() ? data.appName : undefined,
    caption: typeof data.caption === 'string' && data.caption.trim() ? data.caption : undefined,
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : '',
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

export function isValidHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.length >= 8 && trimmed.length <= 2048 && /^https:\/\/.+/i.test(trimmed);
}

// =========================================================================
// AUTH (Firebase Email & Password)
// =========================================================================

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInAdminEmailPassword(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    throw new Error('Email dan password wajib diisi ya kak.');
  }
  try {
    const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return result.user;
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Login Email/Password belum diaktifkan di Firebase Console. Buka Authentication → Sign-in method → aktifkan Email/Password ya kak.'
      );
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      throw new Error('Email atau password salah. Pastikan akun sudah dibuat di Firebase Authentication ya kak.');
    }
    if (code === 'auth/invalid-email') {
      throw new Error('Format email belum benar ya kak.');
    }
    if (code === 'auth/too-many-requests') {
      throw new Error('Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi ya kak.');
    }
    throw err instanceof Error ? err : new Error('Gagal masuk. Silakan coba lagi.');
  }
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (user.email === ADMIN_EMAIL && user.emailVerified) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// =========================================================================
// PRODUCTS / PRICELIST (Real-time)
// =========================================================================

export function subscribeProducts(
  onData: (products: ProductDoc[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'products';
  const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapProductDoc(d.id, d.data()));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Error logged with full context by handleFirestoreError
      }
    }
  );
}

export async function saveProductAdmin(input: {
  id: string;
  isNew: boolean;
  name: string;
  category: CategoryId;
  note?: string;
  askAdmin?: boolean;
  rotation: number;
  washiColor: 'pink' | 'cream' | 'mint';
  sortOrder: number;
  groups: VariantGroup[];
}): Promise<string> {
  const id = input.isNew ? slugifyProductId(input.id || input.name) : input.id;
  const path = `products/${id}`;
  const cleanName = input.name.trim().slice(0, 80);
  if (!cleanName) throw new Error('Nama aplikasi wajib diisi.');

  const cleanRotation = Math.min(3, Math.max(-3, Number(input.rotation) || 0));
  const cleanSort = Math.min(10000, Math.max(0, Math.round(Number(input.sortOrder) || 0)));
  const cleanGroups = sanitizeGroups(input.groups);
  const cleanNote = (input.note || '').trim().slice(0, 300);

  try {
    if (input.isNew) {
      const payload: Record<string, unknown> = {
        id,
        name: cleanName,
        category: input.category,
        note: cleanNote,
        askAdmin: Boolean(input.askAdmin),
        rotation: cleanRotation,
        washiColor: input.washiColor,
        sortOrder: cleanSort,
        groups: cleanGroups,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'products', id), payload);
    } else {
      await updateDoc(doc(db, 'products', id), {
        name: cleanName,
        category: input.category,
        note: cleanNote,
        askAdmin: Boolean(input.askAdmin),
        rotation: cleanRotation,
        washiColor: input.washiColor,
        sortOrder: cleanSort,
        groups: cleanGroups,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductAdmin(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importDefaultProductsAdmin(defaults: Product[]): Promise<number> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    defaults.forEach((p, idx) => {
      const id = slugifyProductId(p.id);
      const refDoc = doc(db, 'products', id);
      batch.set(refDoc, {
        id,
        name: p.name.trim().slice(0, 80),
        category: p.category,
        note: (p.note || '').trim().slice(0, 300),
        askAdmin: Boolean(p.askAdmin),
        rotation: Math.min(3, Math.max(-3, p.rotation)),
        washiColor: p.washiColor,
        sortOrder: idx,
        groups: sanitizeGroups(p.groups),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return defaults.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// PROOF GALLERY (Bukti TF & Bukti Login) — Real-time
// =========================================================================

export function subscribeProofs(
  maxCount: number,
  onData: (proofs: ProofItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'proofs';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(maxCount));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapProofDoc(d.id, d.data()));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Error logged with full context by handleFirestoreError
      }
    }
  );
}

async function compressImageFile(file: File, maxDim = 1280, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else resolve(file);
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error('Gambar gagal dibaca. Coba file lain ya kak.'));
    };
    img.src = objUrl;
  });
}

export async function uploadProofImage(file: File): Promise<string> {
  if (!auth.currentUser) {
    throw new Error('Silakan login sebagai admin dulu ya kak.');
  }
  const compressed = await compressImageFile(file);
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storagePath = `proofs/${Date.now()}-${safeName}.jpg`;
  const fileRef = ref(storage, storagePath);
  try {
    await uploadBytes(fileRef, compressed, { contentType: 'image/jpeg' });
    return await getDownloadURL(fileRef);
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Upload ke Firebase Storage belum aktif/ditolak (${raw}). Sementara bisa paste URL gambar https:// langsung di kolom URL ya kak!`
    );
  }
}

export async function createProofAdmin(input: {
  type: ProofType;
  title: string;
  appName?: string;
  caption?: string;
  imageUrl: string;
}): Promise<string> {
  if (!auth.currentUser) throw new Error('Silakan login sebagai admin terlebih dahulu.');
  const title = input.title.trim().slice(0, 100);
  const imageUrl = input.imageUrl.trim();
  if (!title) throw new Error('Judul proof wajib diisi.');
  if (!isValidHttpsUrl(imageUrl)) {
    throw new Error('URL gambar wajib diawali https:// (upload gambar atau tempel link HTTPS).');
  }

  const refDoc = doc(collection(db, 'proofs'));
  const path = `proofs/${refDoc.id}`;
  try {
    await setDoc(refDoc, {
      type: input.type,
      title,
      appName: (input.appName || '').trim().slice(0, 80),
      caption: (input.caption || '').trim().slice(0, 240),
      imageUrl,
      createdBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return refDoc.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProofAdmin(
  id: string,
  input: {
    type: ProofType;
    title: string;
    appName?: string;
    caption?: string;
    imageUrl: string;
  }
): Promise<void> {
  const title = input.title.trim().slice(0, 100);
  const imageUrl = input.imageUrl.trim();
  if (!title) throw new Error('Judul proof wajib diisi.');
  if (!isValidHttpsUrl(imageUrl)) {
    throw new Error('URL gambar wajib diawali https://.');
  }
  const path = `proofs/${id}`;
  try {
    await updateDoc(doc(db, 'proofs', id), {
      type: input.type,
      title,
      appName: (input.appName || '').trim().slice(0, 80),
      caption: (input.caption || '').trim().slice(0, 240),
      imageUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProofAdmin(id: string): Promise<void> {
  const path = `proofs/${id}`;
  try {
    await deleteDoc(doc(db, 'proofs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// LOYCA (CUSTOMER CARDS & STAMPS SUBCOLLECTION)
// =========================================================================

export async function createLoycaCard(
  usernameRaw: string,
  displayNameRaw?: string
): Promise<LoycaCard> {
  const cleanUser = usernameRaw.trim().replace(/^@+/, '').slice(0, 60);
  if (!cleanUser) throw new Error('Username wajib diisi.');
  const cleanDisplay = ((displayNameRaw || '').trim() || cleanUser).slice(0, 80);

  let code = generateLoycaCode();
  for (let i = 0; i < 4; i++) {
    const existing = await getDoc(doc(db, 'customers', code));
    if (!existing.exists()) break;
    code = generateLoycaCode();
  }

  const path = `customers/${code}`;
  try {
    await setDoc(doc(db, 'customers', code), {
      code,
      username: cleanUser,
      displayName: cleanDisplay,
      stampCount: 0,
      redeemedRewards: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: code,
      code,
      username: cleanUser,
      display_name: cleanDisplay,
      stampCount: 0,
      created_at: new Date().toISOString(),
      stamps: [],
      redeemed_rewards: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

async function fetchCardStamps(code: string): Promise<StampEntry[]> {
  const stampsPath = `customers/${code}/stamps`;
  const q = query(collection(db, stampsPath), orderBy('createdAt', 'desc'), limit(50));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const sd = d.data();
    return {
      id: d.id,
      note: typeof sd.note === 'string' ? sd.note : 'Transaksi selesai',
      createdBy: typeof sd.createdBy === 'string' ? sd.createdBy : undefined,
      created_at: tsToIso(sd.createdAt),
    };
  });
}

export async function lookupLoycaCard(codeRaw: string): Promise<LoycaCard | null> {
  const cleanCode = codeRaw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!cleanCode || cleanCode.length < 4) return null;
  const path = `customers/${cleanCode}`;
  try {
    const snap = await getDoc(doc(db, 'customers', cleanCode));
    if (!snap.exists()) return null;
    const d = snap.data();
    const stamps = await fetchCardStamps(cleanCode);
    return {
      id: snap.id,
      code: typeof d.code === 'string' ? d.code : snap.id,
      username: typeof d.username === 'string' ? d.username : '',
      display_name: typeof d.displayName === 'string' ? d.displayName : d.username || '',
      stampCount: typeof d.stampCount === 'number' ? d.stampCount : stamps.length,
      created_at: tsToIso(d.createdAt),
      stamps,
      redeemed_rewards: Array.isArray(d.redeemedRewards) ? (d.redeemedRewards as string[]) : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listAllCustomersAdmin(): Promise<LoycaCard[]> {
  const path = 'customers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        code: typeof data.code === 'string' ? data.code : d.id,
        username: typeof data.username === 'string' ? data.username : '',
        display_name: typeof data.displayName === 'string' ? data.displayName : data.username || '',
        stampCount: typeof data.stampCount === 'number' ? data.stampCount : 0,
        created_at: tsToIso(data.createdAt),
        stamps: [],
        redeemed_rewards: Array.isArray(data.redeemedRewards)
          ? (data.redeemedRewards as string[])
          : [],
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addStampAdmin(code: string, note?: string): Promise<void> {
  if (!auth.currentUser) throw new Error('Silakan login sebagai admin.');
  const path = `customers/${code}/stamps`;
  try {
    const batch = writeBatch(db);
    const stampRef = doc(collection(db, 'customers', code, 'stamps'));
    batch.set(stampRef, {
      note: (note?.trim() || 'Transaksi selesai').slice(0, 120),
      createdBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'customers', code), {
      stampCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeLatestStampAdmin(code: string, stampId: string): Promise<void> {
  const path = `customers/${code}/stamps/${stampId}`;
  try {
    await runTransaction(db, async (tx) => {
      const cardRef = doc(db, 'customers', code);
      const stampRef = doc(db, 'customers', code, 'stamps', stampId);
      const cardSnap = await tx.get(cardRef);
      if (!cardSnap.exists()) throw new Error('Kartu tidak ditemukan.');
      const curCount = typeof cardSnap.data().stampCount === 'number' ? cardSnap.data().stampCount : 0;
      tx.delete(stampRef);
      tx.update(cardRef, {
        stampCount: Math.max(0, curCount - 1),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleRewardRedeemedAdmin(
  code: string,
  rewardKey: string,
  markRedeemed: boolean
): Promise<void> {
  const path = `customers/${code}`;
  try {
    await runTransaction(db, async (tx) => {
      const cardRef = doc(db, 'customers', code);
      const cardSnap = await tx.get(cardRef);
      if (!cardSnap.exists()) throw new Error('Kartu tidak ditemukan.');
      const cur = Array.isArray(cardSnap.data().redeemedRewards)
        ? (cardSnap.data().redeemedRewards as string[])
        : [];
      const set = new Set(cur);
      if (markRedeemed) set.add(rewardKey);
      else set.delete(rewardKey);
      tx.update(cardRef, {
        redeemedRewards: Array.from(set).slice(0, 20),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =========================================================================
// TESTIMONIALS (LAPAK TESTI)
// =========================================================================

function mapTestimonialDoc(id: string, d: Record<string, unknown>): Testimonial {
  return {
    id,
    name: typeof d.name === 'string' ? d.name : 'Pembeli',
    app_name: typeof d.appName === 'string' ? d.appName : 'Lainnya',
    rating: typeof d.rating === 'number' ? d.rating : 5,
    message: typeof d.message === 'string' ? d.message : '',
    is_anonymous: Boolean(d.isAnonymous),
    status: d.status === 'pending' ? 'pending' : 'approved',
    created_at: tsToIso(d.createdAt),
  };
}

export async function getApprovedTestimonials(): Promise<Testimonial[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), where('status', '==', 'approved'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapTestimonialDoc(d.id, d.data()))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getAllTestimonialsAdmin(): Promise<Testimonial[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapTestimonialDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitTestimonial(input: {
  name: string;
  app_name: string;
  rating: number;
  message: string;
  is_anonymous: boolean;
}): Promise<void> {
  const path = 'testimonials';
  const safeName = input.is_anonymous ? 'Anonymous' : (input.name.trim() || 'Pembeli').slice(0, 80);
  const safeApp = (input.app_name.trim() || 'Lainnya').slice(0, 80);
  const safeMsg = input.message.trim().slice(0, 400);
  const safeRating = Math.min(5, Math.max(1, Math.round(input.rating)));

  if (!safeMsg) throw new Error('Isi testimoni wajib diisi.');

  try {
    const refDoc = doc(collection(db, path));
    await setDoc(refDoc, {
      name: safeName,
      appName: safeApp,
      rating: safeRating,
      message: safeMsg,
      isAnonymous: Boolean(input.is_anonymous),
      status: 'approved',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTestimonialStatusAdmin(
  id: string,
  status: 'approved' | 'pending'
): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await updateDoc(doc(db, 'testimonials', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTestimonialAdmin(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
