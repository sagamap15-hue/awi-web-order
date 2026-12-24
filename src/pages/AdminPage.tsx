import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Gift,
  ImagePlus,
  LogIn,
  LogOut,
  MessageSquareHeart,
  Pencil,
  Plus,
  QrCode,
  Receipt,
  Save,
  Search,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { LOYCA_CONFIG } from '../config/loyca';
import { CATEGORIES, CategoryId, PRODUCTS, VariantGroup } from '../data/products';
import {
  LoycaCard,
  ProductDoc,
  ProofItem,
  ProofType,
  Testimonial,
  addStampAdmin,
  checkIsUserAdmin,
  createProofAdmin,
  deleteProductAdmin,
  deleteProofAdmin,
  deleteTestimonialAdmin,
  getAllTestimonialsAdmin,
  importDefaultProductsAdmin,
  listAllCustomersAdmin,
  lookupLoycaCard,
  removeLatestStampAdmin,
  saveProductAdmin,
  signInAdminEmailPassword,
  signOutAdmin,
  subscribeAuth,
  toggleRewardRedeemedAdmin,
  updateProofAdmin,
  updateTestimonialStatusAdmin,
  uploadProofImage,
} from '../lib/dataService';
import { formatDateId, formatFromK } from '../utils/format';
import { AppLogo } from '../components/AppLogos';

type AdminTab = 'pricelist' | 'proof' | 'loyca' | 'testi';

interface AdminPageProps {
  cloudProducts: ProductDoc[];
  productsLoaded: boolean;
  proofs: ProofItem[];
  onShowToast?: (msg: string) => void;
}

interface ProductFormState {
  id: string;
  isNew: boolean;
  name: string;
  category: CategoryId;
  note: string;
  askAdmin: boolean;
  rotation: number;
  washiColor: 'pink' | 'cream' | 'mint';
  sortOrder: number;
  groups: VariantGroup[];
}

interface ProofFormState {
  editingId: string | null;
  type: ProofType;
  title: string;
  appName: string;
  caption: string;
  imageUrl: string;
}

function emptyProductForm(nextOrder: number): ProductFormState {
  return {
    id: '',
    isNew: true,
    name: '',
    category: 'streaming',
    note: '',
    askAdmin: false,
    rotation: 0,
    washiColor: 'pink',
    sortOrder: nextOrder,
    groups: [
      {
        name: 'SHARING (1P1U)',
        items: [{ duration: '1 bulan', priceK: 20 }],
      },
    ],
  };
}

function emptyProofForm(): ProofFormState {
  return {
    editingId: null,
    type: 'tf',
    title: '',
    appName: '',
    caption: '',
    imageUrl: '',
  };
}

function parseFriendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  try {
    const parsed = JSON.parse(msg) as { error?: string };
    if (parsed.error) return parsed.error;
  } catch {
    // not JSON
  }
  return msg;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  cloudProducts,
  productsLoaded,
  proofs,
  onShowToast,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  const [tab, setTab] = useState<AdminTab>(() => {
    try {
      const qs = window.location.hash.split('?')[1] || '';
      const t = new URLSearchParams(qs).get('tab');
      if (t === 'proof' || t === 'loyca' || t === 'testi' || t === 'pricelist') return t;
    } catch {
      // ignore
    }
    return 'pricelist';
  });
  const [statusMsg, setStatusMsg] = useState('');
  const [statusTone, setStatusTone] = useState<'ok' | 'err'>('ok');

  // Pricelist state
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState<CategoryId | 'all'>('all');
  const [productForm, setProductForm] = useState<ProductFormState | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [importingDefaults, setImportingDefaults] = useState(false);
  const [confirmDeleteProd, setConfirmDeleteProd] = useState<string | null>(null);

  // Proof state
  const [proofFilter, setProofFilter] = useState<'all' | ProofType>('all');
  const [proofForm, setProofForm] = useState<ProofFormState | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProof, setSavingProof] = useState(false);
  const [confirmDeleteProof, setConfirmDeleteProof] = useState<string | null>(null);

  // Loyca & Testi state
  const [customers, setCustomers] = useState<LoycaCard[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [activeCard, setActiveCard] = useState<LoycaCard | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [stampNote, setStampNote] = useState('');
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const flash = (msg: string, tone: 'ok' | 'err' = 'ok') => {
    setStatusMsg(msg);
    setStatusTone(tone);
    if (tone === 'ok' && onShowToast) onShowToast(msg);
  };

  useEffect(() => {
    const unsub = subscribeAuth(async (u) => {
      setUser(u);
      if (u) {
        const ok = await checkIsUserAdmin(u);
        setIsAdmin(ok);
        if (ok) void loadSecondaryAdminData();
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => {
      unsub();
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const loadSecondaryAdminData = async () => {
    try {
      const [custs, testis] = await Promise.all([
        listAllCustomersAdmin(),
        getAllTestimonialsAdmin(),
      ]);
      setCustomers(custs);
      setTestimonials(testis);
    } catch (e) {
      flash(`Gagal memuat data Loyca/Testi: ${parseFriendlyError(e)}`, 'err');
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSigningIn(true);
    try {
      const u = await signInAdminEmailPassword(loginEmail, loginPassword);
      const ok = await checkIsUserAdmin(u);
      setIsAdmin(ok);
      if (ok) {
        setLoginPassword('');
        await loadSecondaryAdminData();
      } else {
        setAuthError(
          `Akun ${u.email || 'ini'} berhasil login, tetapi UID-nya belum ditambahkan ke koleksi admins di Firestore.`
        );
      }
    } catch (err) {
      setAuthError(parseFriendlyError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleLogout = async () => {
    await stopScanner();
    await signOutAdmin();
    setIsAdmin(false);
    setActiveCard(null);
    setProductForm(null);
    setProofForm(null);
  };

  // ================= PRICELIST HANDLERS =================
  const effectiveProducts: ProductDoc[] = useMemo(() => {
    if (cloudProducts.length > 0) return cloudProducts;
    return PRODUCTS.map((p, idx) => ({ ...p, sortOrder: idx }));
  }, [cloudProducts]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return effectiveProducts.filter((p) => {
      if (prodCatFilter !== 'all' && p.category !== prodCatFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.groups.some((g) => g.name.toLowerCase().includes(q))
      );
    });
  }, [effectiveProducts, prodSearch, prodCatFilter]);

  const handleImportDefaults = async () => {
    setImportingDefaults(true);
    try {
      const count = await importDefaultProductsAdmin(PRODUCTS);
      flash(`${count} pricelist bawaan berhasil disimpan ke Firebase & live sekarang!`);
    } catch (e) {
      flash(`Gagal import pricelist: ${parseFriendlyError(e)}`, 'err');
    } finally {
      setImportingDefaults(false);
    }
  };

  const openEditProduct = (p: ProductDoc) => {
    setConfirmDeleteProd(null);
    setProductForm({
      id: p.id,
      isNew: false,
      name: p.name,
      category: p.category,
      note: p.note || '',
      askAdmin: Boolean(p.askAdmin),
      rotation: p.rotation,
      washiColor: p.washiColor,
      sortOrder: p.sortOrder,
      groups: p.groups.map((g) => ({
        name: g.name,
        items: g.items.map((it) => ({ duration: it.duration, priceK: it.priceK })),
      })),
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm) return;
    setSavingProduct(true);
    try {
      // If cloud catalog is still empty, persist all default apps with this edit/addition applied
      // so the live storefront never shrinks from 41 apps to just 1.
      if (cloudProducts.length === 0) {
        const editedItem = {
          id: productForm.isNew
            ? productForm.name
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 48) || `app-${Date.now().toString(36)}`
            : productForm.id,
          name: productForm.name.trim(),
          category: productForm.category,
          note: productForm.note.trim() || undefined,
          askAdmin: productForm.askAdmin,
          rotation: productForm.rotation,
          washiColor: productForm.washiColor,
          groups: productForm.groups,
        };
        const merged = productForm.isNew
          ? [...PRODUCTS, editedItem]
          : PRODUCTS.map((p) => (p.id === productForm.id ? editedItem : p));
        await importDefaultProductsAdmin(merged);
      } else {
        await saveProductAdmin({
          id: productForm.id,
          isNew: productForm.isNew,
          name: productForm.name,
          category: productForm.category,
          note: productForm.note,
          askAdmin: productForm.askAdmin,
          rotation: productForm.rotation,
          washiColor: productForm.washiColor,
          sortOrder: productForm.sortOrder,
          groups: productForm.groups,
        });
      }
      flash(
        productForm.isNew
          ? `"${productForm.name}" berhasil ditambahkan & langsung live!`
          : `Perubahan "${productForm.name}" tersimpan permanen & langsung live!`
      );
      setProductForm(null);
    } catch (err) {
      flash(`Gagal menyimpan produk: ${parseFriendlyError(err)}`, 'err');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    try {
      if (cloudProducts.length === 0) {
        await importDefaultProductsAdmin(PRODUCTS.filter((p) => p.id !== id));
      } else {
        await deleteProductAdmin(id);
      }
      setConfirmDeleteProd(null);
      flash(`"${name}" berhasil dihapus dari pricelist.`);
    } catch (err) {
      flash(`Gagal menghapus produk: ${parseFriendlyError(err)}`, 'err');
    }
  };

  // Group / item helpers inside product editor
  const addGroup = () => {
    if (!productForm) return;
    setProductForm({
      ...productForm,
      groups: [...productForm.groups, { name: 'VARIAN BARU', items: [{ duration: '1 bulan', priceK: 10 }] }],
    });
  };

  const removeGroup = (gIdx: number) => {
    if (!productForm) return;
    setProductForm({
      ...productForm,
      groups: productForm.groups.filter((_, i) => i !== gIdx),
    });
  };

  const updateGroupName = (gIdx: number, name: string) => {
    if (!productForm) return;
    setProductForm({
      ...productForm,
      groups: productForm.groups.map((g, i) => (i === gIdx ? { ...g, name } : g)),
    });
  };

  const addPriceItem = (gIdx: number) => {
    if (!productForm) return;
    setProductForm({
      ...productForm,
      groups: productForm.groups.map((g, i) =>
        i === gIdx ? { ...g, items: [...g.items, { duration: '1 bulan', priceK: 10 }] } : g
      ),
    });
  };

  const updatePriceItem = (
    gIdx: number,
    itIdx: number,
    field: 'duration' | 'priceK',
    value: string
  ) => {
    if (!productForm) return;
    setProductForm({
      ...productForm,
      groups: productForm.groups.map((g, i) =>
        i === gIdx
          ? {
              ...g,
              items: g.items.map((it, j) =>
                j === itIdx
                  ? {
                      ...it,
                      [field]: field === 'priceK' ? Number(value) || 0 : value,
                    }
                  : it
              ),
            }
          : g
      ),
    });
  };

  const removePriceItem = (gIdx: number, itIdx: number) => {
    if (!productForm) return;
    setProductForm({
      ...productForm,
      groups: productForm.groups.map((g, i) =>
        i === gIdx ? { ...g, items: g.items.filter((_, j) => j !== itIdx) } : g
      ),
    });
  };

  // ================= PROOF HANDLERS =================
  const filteredProofs = useMemo(() => {
    if (proofFilter === 'all') return proofs;
    return proofs.filter((p) => p.type === proofFilter);
  }, [proofs, proofFilter]);

  const handleUploadProofFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !proofForm) return;
    setUploadingImage(true);
    try {
      const url = await uploadProofImage(file);
      setProofForm((prev) => (prev ? { ...prev, imageUrl: url } : prev));
      flash('Gambar berhasil di-upload!');
    } catch (err) {
      flash(parseFriendlyError(err), 'err');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSaveProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofForm) return;
    setSavingProof(true);
    try {
      if (proofForm.editingId) {
        await updateProofAdmin(proofForm.editingId, {
          type: proofForm.type,
          title: proofForm.title,
          appName: proofForm.appName,
          caption: proofForm.caption,
          imageUrl: proofForm.imageUrl,
        });
        flash('Proof berhasil diperbarui & langsung tampil di website!');
      } else {
        await createProofAdmin({
          type: proofForm.type,
          title: proofForm.title,
          appName: proofForm.appName,
          caption: proofForm.caption,
          imageUrl: proofForm.imageUrl,
        });
        flash('Proof baru berhasil ditambahkan & langsung tampil di website!');
      }
      setProofForm(null);
    } catch (err) {
      flash(`Gagal menyimpan proof: ${parseFriendlyError(err)}`, 'err');
    } finally {
      setSavingProof(false);
    }
  };

  const handleDeleteProof = async (id: string) => {
    try {
      await deleteProofAdmin(id);
      setConfirmDeleteProof(null);
      flash('Proof berhasil dihapus.');
    } catch (err) {
      flash(`Gagal menghapus proof: ${parseFriendlyError(err)}`, 'err');
    }
  };

  // ================= LOYCA & TESTI HANDLERS =================
  const stopScanner = async () => {
    try {
      if (scannerRef.current && scannerRef.current.isScanning) {
        await scannerRef.current.stop();
      }
    } catch {
      // ignore stop errors
    } finally {
      setScanning(false);
    }
  };

  const startScanner = async () => {
    try {
      setScanning(true);
      await new Promise((r) => setTimeout(r, 80));
      const qr = new Html5Qrcode('admin-qr-reader');
      scannerRef.current = qr;
      await qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          await stopScanner();
          const code = decodedText.trim().toUpperCase();
          setManualCode(code);
          await openCardByCode(code);
        },
        () => {}
      );
    } catch (e) {
      setScanning(false);
      flash(
        e instanceof Error
          ? `Kamera belum bisa diakses: ${e.message}. Ketik kode manual saja ya kak.`
          : 'Kamera tidak tersedia.',
        'err'
      );
    }
  };

  const openCardByCode = async (codeRaw: string) => {
    const clean = codeRaw.trim().toUpperCase();
    if (!clean) return;
    try {
      const found = await lookupLoycaCard(clean);
      if (!found) {
        flash(`Kartu dengan kode ${clean} tidak ditemukan.`, 'err');
        return;
      }
      setActiveCard(found);
      flash(`Kartu ${found.code} (@${found.username}) berhasil dibuka.`);
    } catch (e) {
      flash(`Gagal mencari kartu: ${parseFriendlyError(e)}`, 'err');
    }
  };

  const handleGiveStamp = async () => {
    if (!activeCard) return;
    try {
      await addStampAdmin(activeCard.code, stampNote || 'Order selesai');
      setStampNote('');
      const fresh = await lookupLoycaCard(activeCard.code);
      if (fresh) setActiveCard(fresh);
      await loadSecondaryAdminData();
      flash(`+1 stamp ditambahkan ke ${activeCard.code}!`);
    } catch (e) {
      flash(`Gagal menambah stamp: ${parseFriendlyError(e)}`, 'err');
    }
  };

  const handleUndoStamp = async () => {
    if (!activeCard || activeCard.stamps.length === 0) return;
    try {
      await removeLatestStampAdmin(activeCard.code, activeCard.stamps[0].id);
      const fresh = await lookupLoycaCard(activeCard.code);
      if (fresh) setActiveCard(fresh);
      await loadSecondaryAdminData();
      flash(`1 stamp terakhir dihapus dari ${activeCard.code}.`);
    } catch (e) {
      flash(`Gagal menghapus stamp: ${parseFriendlyError(e)}`, 'err');
    }
  };

  const handleToggleReward = async (rewardKey: string, currentRedeemed: boolean) => {
    if (!activeCard) return;
    try {
      await toggleRewardRedeemedAdmin(activeCard.code, rewardKey, !currentRedeemed);
      const fresh = await lookupLoycaCard(activeCard.code);
      if (fresh) setActiveCard(fresh);
      await loadSecondaryAdminData();
    } catch (e) {
      flash(`Gagal mengubah status hadiah: ${parseFriendlyError(e)}`, 'err');
    }
  };

  const handleApproveTesti = async (id: string, nextStatus: 'approved' | 'pending') => {
    try {
      await updateTestimonialStatusAdmin(id, nextStatus);
      await loadSecondaryAdminData();
    } catch (e) {
      flash(`Gagal update testimoni: ${parseFriendlyError(e)}`, 'err');
    }
  };

  const handleDeleteTesti = async (id: string) => {
    try {
      await deleteTestimonialAdmin(id);
      await loadSecondaryAdminData();
      flash('Testimoni dihapus.');
    } catch (e) {
      flash(`Gagal menghapus testimoni: ${parseFriendlyError(e)}`, 'err');
    }
  };

  // ================= AUTH LOADING / LOGIN GATE =================
  if (!authReady) {
    return (
      <div className="py-16 text-center font-body text-xl text-[var(--ink-muted)]">
        Memeriksa sesi admin...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto py-8">
        <div className="paper-card paper-lined rounded-2xl p-6 space-y-5">
          <div className="washi-tape washi-pink w-24 mx-auto -mt-8 mb-1" aria-hidden="true" />
          <div className="text-center space-y-1">
            <ShieldCheck className="w-12 h-12 text-[var(--cherry)] mx-auto" />
            <h1 className="font-title text-3xl text-[var(--cherry)]">Panel Admin @ladybgug</h1>
            <p className="font-body text-base text-[var(--ink-secondary)]">
              Masuk dengan email &amp; password admin Firebase untuk mengedit pricelist, upload proof TF/login, dan kelola Loyca.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="rounded-xl bg-[var(--cream-note)] border border-[var(--cream-note-border)] p-4 font-body text-sm text-[var(--ink-primary)] space-y-2.5">
              <p>
                Berhasil login sebagai <strong>{user.email}</strong>, namun akses admin belum aktif.
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Tambahkan dokumen baru di Firestore koleksi <strong>admins</strong> dengan <strong>Document ID</strong> berikut:
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 min-w-0 truncate rounded-lg bg-[var(--paper-cream)] border border-[var(--border-paper)] px-2.5 py-1.5 font-label text-xs text-[var(--cherry)]">
                  {user.uid}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyUid(user.uid)}
                  className="min-h-[34px] px-3 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] font-label text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedUid ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUid ? 'Disalin' : 'Salin'}
                </button>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-[36px] rounded-lg bg-white text-[var(--cherry)] font-label text-xs border border-[var(--border-paper)] cursor-pointer"
              >
                Keluar &amp; ganti akun
              </button>
            </div>
          )}

          {(!user || !isAdmin) && (
            <form onSubmit={handleEmailLogin} className="space-y-3.5 text-left">
              <label className="block space-y-1">
                <span className="font-hand text-lg text-[var(--ink-primary)]">Email Admin</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@emailkamu.com"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-hand text-lg text-[var(--ink-primary)]">Password</span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan password admin"
                    className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--cherry)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              {authError && (
                <p className="font-body text-sm text-[var(--cherry)] bg-[var(--pink-soft)] rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full min-h-[48px] rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold flex items-center justify-center gap-2 hover:bg-[var(--cherry)] transition-all cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-5 h-5" />
                {signingIn ? 'Memeriksa akun...' : 'Masuk Panel Admin'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-title text-3xl sm:text-4xl text-[var(--cherry)] leading-tight">
            Panel Admin @ladybgug
          </h1>
          <p className="font-body text-base text-[var(--ink-secondary)]">
            Login sebagai {user.email} · Semua perubahan tersimpan permanen &amp; real-time di Firebase.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[40px] px-4 rounded-xl bg-[var(--paper-blush)] border border-[var(--border-paper)] text-[var(--cherry)] font-body text-base flex items-center gap-2 cursor-pointer hover:bg-[var(--pink-soft)]"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'pricelist', label: `Pricelist (${effectiveProducts.length})`, icon: <Store className="w-4 h-4" /> },
            { id: 'proof', label: `Proof (${proofs.length})`, icon: <Receipt className="w-4 h-4" /> },
            { id: 'loyca', label: `Loyca (${customers.length})`, icon: <QrCode className="w-4 h-4" /> },
            { id: 'testi', label: `Testi (${testimonials.length})`, icon: <MessageSquareHeart className="w-4 h-4" /> },
          ] as { id: AdminTab; label: string; icon: React.ReactNode }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setStatusMsg('');
            }}
            className={`min-h-[42px] px-4 rounded-xl font-hand text-lg flex items-center gap-1.5 border transition-all cursor-pointer ${
              tab === item.id
                ? 'bg-[var(--pink-strong)] text-white border-[var(--pink-strong)] shadow-sm'
                : 'bg-[var(--paper-cream)] text-[var(--ink-secondary)] border-[var(--border-paper)] hover:bg-[var(--pink-soft)]'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl px-4 py-2.5 font-body text-base border ${
            statusTone === 'err'
              ? 'bg-[var(--pink-soft)] border-[var(--cherry)]/40 text-[var(--cherry)]'
              : 'bg-[var(--mint-tab)] border-[var(--border-paper)] text-[var(--ink-primary)]'
          }`}
        >
          {statusMsg}
        </div>
      )}

      {/* ================= TAB 1: PRICELIST EDITOR ================= */}
      {tab === 'pricelist' && (
        <div className="space-y-5">
          {/* Empty cloud catalog prompt (explicit one-click import, never auto-seed!) */}
          {productsLoaded && cloudProducts.length === 0 && (
            <div className="paper-card rounded-2xl p-5 border-2 border-dashed border-[var(--pink-mid)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-hand text-2xl text-[var(--cherry)]">
                  Database pricelist masih kosong nih kak
                </h2>
                <p className="font-body text-base text-[var(--ink-secondary)]">
                  Klik tombol di samping untuk menyalin {PRODUCTS.length} aplikasi bawaan ke Firebase supaya bisa langsung diedit &amp; sinkron real-time!
                </p>
              </div>
              <button
                type="button"
                disabled={importingDefaults}
                onClick={handleImportDefaults}
                className="min-h-[46px] px-5 rounded-xl bg-[var(--pink-strong)] text-white font-body text-base font-bold flex items-center gap-2 hover:bg-[var(--cherry)] cursor-pointer shrink-0 disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                {importingDefaults ? 'Mengimpor...' : `Import ${PRODUCTS.length} Pricelist Bawaan`}
              </button>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="relative flex-1 block">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                placeholder="Cari aplikasi di pricelist..."
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
              />
            </label>

            <select
              value={prodCatFilter}
              onChange={(e) => setProdCatFilter(e.target.value as CategoryId | 'all')}
              className="min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
            >
              <option value="all">Semua Kategori</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setProductForm(emptyProductForm(effectiveProducts.length))}
              className="min-h-[44px] px-5 rounded-xl bg-[var(--pink-strong)] text-white font-body text-base font-bold flex items-center justify-center gap-1.5 hover:bg-[var(--cherry)] cursor-pointer shrink-0"
            >
              <Plus className="w-5 h-5" />
              Tambah Aplikasi
            </button>
          </div>

          {/* Product Form Modal/Card */}
          {productForm && (
            <form
              onSubmit={handleSaveProduct}
              className="paper-card rounded-2xl p-5 sm:p-6 space-y-5 border-2 border-[var(--pink-strong)]"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[var(--border-paper)]">
                <h2 className="font-title text-2xl sm:text-3xl text-[var(--cherry)]">
                  {productForm.isNew ? 'Tambah Aplikasi Baru' : `Edit ${productForm.name}`}
                </h2>
                <button
                  type="button"
                  onClick={() => setProductForm(null)}
                  className="w-9 h-9 rounded-full bg-[var(--paper-blush)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <label className="block space-y-1">
                  <span className="font-hand text-lg">Nama Aplikasi *</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="misal: Netflix"
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-hand text-lg">Kategori</span>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({ ...productForm, category: e.target.value as CategoryId })
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-hand text-lg">Urutan Tampil</span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={productForm.sortOrder}
                    onChange={(e) =>
                      setProductForm({ ...productForm, sortOrder: Number(e.target.value) || 0 })
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-label text-sm"
                  />
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="font-hand text-lg">Catatan Tambahan (opsional)</span>
                  <input
                    type="text"
                    maxLength={300}
                    value={productForm.note}
                    onChange={(e) => setProductForm({ ...productForm, note: e.target.value })}
                    placeholder="misal: All device, full garansi"
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-hand text-lg">Warna Washi Tape</span>
                  <select
                    value={productForm.washiColor}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        washiColor: e.target.value as 'pink' | 'cream' | 'mint',
                      })
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                  >
                    <option value="pink">Pink</option>
                    <option value="cream">Cream</option>
                    <option value="mint">Mint</option>
                  </select>
                </label>
              </div>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={productForm.askAdmin}
                  onChange={(e) => setProductForm({ ...productForm, askAdmin: e.target.checked })}
                  className="w-5 h-5 accent-[var(--pink-strong)]"
                />
                <span className="font-body text-base">
                  Tampilkan sebagai <strong>&ldquo;Tanya admin&rdquo;</strong> (tanpa daftar harga)
                </span>
              </label>

              {/* Variant Groups & Prices Editor */}
              {!productForm.askAdmin && (
                <div className="space-y-3 pt-2 border-t border-dashed border-[var(--border-paper)]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-hand text-xl text-[var(--cherry)]">
                      Grup Paket &amp; Harga (dalam K / ribu rupiah)
                    </h3>
                    <button
                      type="button"
                      onClick={addGroup}
                      className="min-h-[36px] px-3 rounded-lg bg-[var(--mint-tab)] border border-[var(--border-paper)] font-label text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah Grup
                    </button>
                  </div>

                  {productForm.groups.map((grp, gIdx) => (
                    <div
                      key={gIdx}
                      className="rounded-xl p-3.5 bg-[var(--paper-blush)] border border-[var(--border-paper)] space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={grp.name}
                          onChange={(e) => updateGroupName(gIdx, e.target.value)}
                          placeholder="Nama grup (misal: SHARING 1P1U)"
                          className="flex-1 min-h-[38px] px-3 rounded-lg bg-[var(--paper-cream)] border border-[var(--border-paper)] font-label text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => removeGroup(gIdx)}
                          aria-label="Hapus grup"
                          className="w-9 h-9 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        {grp.items.map((it, itIdx) => (
                          <div key={itIdx} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                            <input
                              type="text"
                              required
                              maxLength={80}
                              value={it.duration}
                              onChange={(e) =>
                                updatePriceItem(gIdx, itIdx, 'duration', e.target.value)
                              }
                              placeholder="Durasi (misal: 1 bulan)"
                              className="flex-1 min-w-[140px] min-h-[38px] px-3 rounded-lg bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                            />
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="0.5"
                                min={0}
                                max={10000}
                                required
                                value={it.priceK}
                                onChange={(e) =>
                                  updatePriceItem(gIdx, itIdx, 'priceK', e.target.value)
                                }
                                className="w-24 min-h-[38px] px-2.5 rounded-lg bg-[var(--paper-cream)] border border-[var(--border-paper)] font-label text-sm"
                              />
                              <span className="font-label text-[11px] text-[var(--ink-secondary)] whitespace-nowrap min-w-[68px]">
                                = {formatFromK(it.priceK)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removePriceItem(gIdx, itIdx)}
                              aria-label="Hapus baris harga"
                              className="w-8 h-8 rounded-lg bg-[var(--paper-cream)] text-[var(--ink-muted)] hover:text-[var(--cherry)] flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => addPriceItem(gIdx)}
                        className="text-xs font-label text-[var(--cherry)] inline-flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah durasi/harga
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProductForm(null)}
                  className="min-h-[44px] px-5 rounded-xl bg-[var(--paper-blush)] border border-[var(--border-paper)] font-body text-base cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="min-h-[44px] px-6 rounded-xl bg-[var(--pink-strong)] text-white font-body text-base font-bold flex items-center gap-2 hover:bg-[var(--cherry)] cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {savingProduct ? 'Menyimpan...' : 'Simpan Permanen'}
                </button>
              </div>
            </form>
          )}

          {/* Product List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredProducts.map((p) => {
              const totalPrices = p.groups.reduce((acc, g) => acc + g.items.length, 0);
              return (
                <div
                  key={p.id}
                  className="paper-card rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AppLogo id={p.id} size={42} />
                    <div className="min-w-0">
                      <p className="font-hand text-xl text-[var(--ink-primary)] truncate leading-tight">
                        {p.name}
                      </p>
                      <p className="font-label text-[11px] text-[var(--ink-muted)] truncate">
                        {CATEGORIES.find((c) => c.id === p.category)?.shortLabel} ·{' '}
                        {p.askAdmin ? 'Tanya admin' : `${p.groups.length} grup · ${totalPrices} harga`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="min-h-[36px] px-3 rounded-lg bg-[var(--cream-note)] border border-[var(--cream-note-border)] text-[var(--ink-primary)] font-label text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>

                    {confirmDeleteProd === p.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="min-h-[36px] px-2.5 rounded-lg bg-[var(--cherry)] text-white font-label text-[11px] cursor-pointer"
                        >
                          Ya
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProd(null)}
                          className="min-h-[36px] px-2 rounded-lg bg-[var(--paper-blush)] font-label text-[11px] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteProd(p.id)}
                        aria-label={`Hapus ${p.name}`}
                        className="min-h-[36px] px-2.5 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 2: PROOF MANAGER (BUKTI TF & LOGIN) ================= */}
      {tab === 'proof' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(['all', 'tf', 'login'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setProofFilter(f)}
                  className={`min-h-[38px] px-3.5 rounded-xl font-label text-xs border cursor-pointer ${
                    proofFilter === f
                      ? 'bg-[var(--cherry)] text-white border-[var(--cherry)]'
                      : 'bg-[var(--paper-cream)] text-[var(--ink-secondary)] border-[var(--border-paper)]'
                  }`}
                >
                  {f === 'all' ? 'Semua' : f === 'tf' ? 'Bukti TF' : 'Bukti Login'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmDeleteProof(null);
                setProofForm(emptyProofForm());
              }}
              className="min-h-[44px] px-5 rounded-xl bg-[var(--pink-strong)] text-white font-body text-base font-bold flex items-center gap-1.5 hover:bg-[var(--cherry)] cursor-pointer"
            >
              <ImagePlus className="w-5 h-5" />
              Tambah Proof
            </button>
          </div>

          {/* Add / Edit Proof Form */}
          {proofForm && (
            <form
              onSubmit={handleSaveProof}
              className="paper-card rounded-2xl p-5 sm:p-6 space-y-4 border-2 border-[var(--pink-strong)]"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[var(--border-paper)]">
                <h2 className="font-title text-2xl sm:text-3xl text-[var(--cherry)]">
                  {proofForm.editingId ? 'Edit Proof' : 'Upload Proof Baru'}
                </h2>
                <button
                  type="button"
                  onClick={() => setProofForm(null)}
                  className="w-9 h-9 rounded-full bg-[var(--paper-blush)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-7 space-y-3.5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setProofForm({ ...proofForm, type: 'tf' })}
                      className={`flex-1 min-h-[42px] rounded-xl font-hand text-lg border cursor-pointer ${
                        proofForm.type === 'tf'
                          ? 'bg-[var(--cream-note)] border-[var(--cherry)] text-[var(--cherry)]'
                          : 'bg-[var(--paper-cream)] border-[var(--border-paper)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      Bukti TF
                    </button>
                    <button
                      type="button"
                      onClick={() => setProofForm({ ...proofForm, type: 'login' })}
                      className={`flex-1 min-h-[42px] rounded-xl font-hand text-lg border cursor-pointer ${
                        proofForm.type === 'login'
                          ? 'bg-[var(--mint-tab)] border-[var(--cherry)] text-[var(--cherry)]'
                          : 'bg-[var(--paper-cream)] border-[var(--border-paper)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      Bukti Login Berhasil
                    </button>
                  </div>

                  <label className="block space-y-1">
                    <span className="font-hand text-lg">Judul Proof *</span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={proofForm.title}
                      onChange={(e) => setProofForm({ ...proofForm, title: e.target.value })}
                      placeholder="contoh: TF Netflix 1 Bulan / Login Canva Pro"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="font-hand text-lg">Nama Aplikasi (opsional)</span>
                    <input
                      type="text"
                      maxLength={80}
                      list="proof-app-list"
                      value={proofForm.appName}
                      onChange={(e) => setProofForm({ ...proofForm, appName: e.target.value })}
                      placeholder="misal: Netflix, CapCut, Spotify"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                    />
                    <datalist id="proof-app-list">
                      {(cloudProducts.length > 0 ? cloudProducts : PRODUCTS).map((p) => (
                        <option key={p.id} value={p.name} />
                      ))}
                    </datalist>
                  </label>

                  <label className="block space-y-1">
                    <span className="font-hand text-lg">Caption Singkat (opsional)</span>
                    <input
                      type="text"
                      maxLength={240}
                      value={proofForm.caption}
                      onChange={(e) => setProofForm({ ...proofForm, caption: e.target.value })}
                      placeholder="misal: Makasih ordernya kak, lancar terus!"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                    />
                  </label>

                  <div className="space-y-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="min-h-[42px] px-4 rounded-xl bg-[var(--sky-tab)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-label text-xs inline-flex items-center gap-1.5 cursor-pointer hover:brightness-95">
                        <Upload className="w-4 h-4" />
                        {uploadingImage ? 'Mengupload...' : 'Upload Foto'}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingImage}
                          onChange={handleUploadProofFile}
                          className="hidden"
                        />
                      </label>
                      <span className="font-body text-sm text-[var(--ink-muted)]">
                        atau tempel link gambar HTTPS di bawah:
                      </span>
                    </div>

                    <input
                      type="url"
                      required
                      maxLength={2048}
                      value={proofForm.imageUrl}
                      onChange={(e) => setProofForm({ ...proofForm, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-label text-xs"
                    />
                  </div>
                </div>

                {/* Live Preview */}
                <div className="md:col-span-5 flex flex-col gap-2">
                  <span className="font-hand text-lg">Preview Foto</span>
                  <div className="rounded-2xl overflow-hidden bg-[var(--paper-blush)] border-2 border-dashed border-[var(--pink-mid)] aspect-[4/5] flex items-center justify-center">
                    {proofForm.imageUrl ? (
                      <img
                        src={proofForm.imageUrl}
                        alt="Preview proof"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <p className="font-body text-base text-[var(--ink-muted)] text-center px-4">
                        Foto proof akan tampil di sini
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProofForm(null)}
                  className="min-h-[44px] px-5 rounded-xl bg-[var(--paper-blush)] border border-[var(--border-paper)] font-body text-base cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingProof || uploadingImage}
                  className="min-h-[44px] px-6 rounded-xl bg-[var(--pink-strong)] text-white font-body text-base font-bold flex items-center gap-2 hover:bg-[var(--cherry)] cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {savingProof ? 'Menyimpan...' : proofForm.editingId ? 'Update Proof' : 'Simpan Proof'}
                </button>
              </div>
            </form>
          )}

          {/* Proof List */}
          {filteredProofs.length === 0 ? (
            <div className="paper-card rounded-2xl p-10 text-center space-y-1">
              <p className="font-hand text-2xl text-[var(--ink-secondary)]">
                Belum ada proof di kategori ini
              </p>
              <p className="font-body text-base text-[var(--ink-muted)]">
                Klik &ldquo;Tambah Proof&rdquo; untuk menampilkan bukti transfer &amp; login berhasil.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProofs.map((item) => (
                <div key={item.id} className="paper-card rounded-2xl p-3 space-y-2.5">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[var(--paper-blush)] border border-[var(--border-paper)]">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 rounded-lg font-label text-[10px] font-bold ${
                        item.type === 'tf'
                          ? 'bg-[var(--cream-note)] text-[var(--ink-primary)]'
                          : 'bg-[var(--mint-tab)] text-[var(--ink-primary)]'
                      }`}
                    >
                      {item.type === 'tf' ? 'Bukti TF' : 'Bukti Login'}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-hand text-xl text-[var(--cherry)] truncate">{item.title}</p>
                    <p className="font-label text-[11px] text-[var(--ink-muted)] truncate">
                      {item.appName || '-'} · {formatDateId(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setProofForm({
                          editingId: item.id,
                          type: item.type,
                          title: item.title,
                          appName: item.appName || '',
                          caption: item.caption || '',
                          imageUrl: item.imageUrl,
                        })
                      }
                      className="flex-1 min-h-[36px] rounded-lg bg-[var(--cream-note)] border border-[var(--cream-note-border)] font-label text-xs flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    {confirmDeleteProof === item.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteProof(item.id)}
                          className="min-h-[36px] px-2.5 rounded-lg bg-[var(--cherry)] text-white font-label text-[11px] cursor-pointer"
                        >
                          Ya
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProof(null)}
                          className="min-h-[36px] px-2 rounded-lg bg-[var(--paper-blush)] font-label text-[11px] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteProof(item.id)}
                        className="min-h-[36px] px-3 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: LOYCA SCANNER & STAMPS ================= */}
      {tab === 'loyca' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 paper-card rounded-2xl p-5 space-y-4">
            <h2 className="font-hand text-2xl text-[var(--cherry)]">Scan QR / Cari Kode</h2>

            <div className="space-y-2">
              {!scanning ? (
                <button
                  type="button"
                  onClick={startScanner}
                  className="w-full min-h-[46px] rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold flex items-center justify-center gap-2 hover:bg-[var(--cherry)] cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  Scan QR Kamera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopScanner}
                  className="w-full min-h-[46px] rounded-xl bg-[var(--cherry)] text-white font-body text-lg font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CameraOff className="w-5 h-5" />
                  Matikan Kamera
                </button>
              )}

              <div
                id="admin-qr-reader"
                className={`rounded-xl overflow-hidden border border-[var(--border-paper)] ${
                  scanning ? 'min-h-[220px]' : 'hidden'
                }`}
              />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                openCardByCode(manualCode);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                placeholder="Ketik kode: AWI-XXXX"
                className="flex-1 min-h-[44px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-label text-sm uppercase"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-[var(--mint-tab)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-label text-sm cursor-pointer flex items-center gap-1"
              >
                <Search className="w-4 h-4" />
                Cari
              </button>
            </form>

            <div className="pt-2 border-t border-dashed border-[var(--border-paper)] space-y-2">
              <p className="font-label text-xs text-[var(--ink-muted)] uppercase">
                Pelanggan terdaftar ({customers.length})
              </p>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {customers.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => openCardByCode(c.code)}
                    className={`w-full text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      activeCard?.code === c.code
                        ? 'bg-[var(--pink-soft)] border-[var(--pink-strong)]'
                        : 'bg-[var(--paper-blush)] border-transparent hover:border-[var(--border-paper)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-hand text-lg leading-tight truncate">
                        {c.display_name || c.username} (@{c.username})
                      </p>
                      <p className="font-label text-[11px] text-[var(--ink-muted)]">{c.code}</p>
                    </div>
                    <span className="font-label text-xs font-bold text-[var(--cherry)] shrink-0">
                      {c.stampCount}/{LOYCA_CONFIG.maxStamps}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 paper-card rounded-2xl p-5 sm:p-6 space-y-5">
            {!activeCard ? (
              <div className="text-center py-12">
                <p className="font-hand text-2xl text-[var(--ink-secondary)]">
                  Pilih pelanggan atau scan QR dulu ya kak
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-dashed border-[var(--border-paper)]">
                  <div>
                    <p className="font-label text-xs text-[var(--ink-muted)]">{activeCard.code}</p>
                    <h3 className="font-title text-3xl text-[var(--cherry)]">
                      {activeCard.display_name || activeCard.username}
                    </h3>
                    <p className="font-body text-base text-[var(--ink-secondary)]">
                      @{activeCard.username}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-label text-xs text-[var(--ink-muted)]">Total Stamp</p>
                    <p className="font-title text-4xl text-[var(--cherry)]">
                      {Math.max(activeCard.stampCount, activeCard.stamps.length)}/{LOYCA_CONFIG.maxStamps}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={stampNote}
                    onChange={(e) => setStampNote(e.target.value)}
                    placeholder="Catatan (opsional, misal: Netflix 1 bln)"
                    className="flex-1 min-h-[46px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                  />
                  <button
                    type="button"
                    onClick={handleGiveStamp}
                    className="min-h-[46px] px-5 rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold flex items-center justify-center gap-1.5 hover:bg-[var(--cherry)] cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-5 h-5" />
                    Beri Stamp
                  </button>
                  {activeCard.stamps.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUndoStamp}
                      title="Batalkan stamp terakhir"
                      className="min-h-[46px] px-3.5 rounded-xl bg-[var(--paper-blush)] border border-[var(--border-paper)] text-[var(--ink-secondary)] hover:text-[var(--cherry)] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Undo2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-hand text-xl text-[var(--ink-primary)] flex items-center gap-2">
                    <Gift className="w-5 h-5 text-[var(--cherry)]" />
                    Status Hadiah
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {LOYCA_CONFIG.rewards.map((r) => {
                      const redeemed = activeCard.redeemed_rewards.includes(r.key);
                      const count = Math.max(activeCard.stampCount, activeCard.stamps.length);
                      const unlocked = count >= r.stampsRequired;
                      return (
                        <div
                          key={r.key}
                          className="p-3 rounded-xl bg-[var(--paper-blush)] border border-[var(--border-paper)] flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-label text-[11px] text-[var(--cherry)]">
                              Ke-{r.stampsRequired}
                            </p>
                            <p className="font-hand text-lg leading-tight">{r.title}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleReward(r.key, redeemed)}
                            className={`min-h-[34px] px-3 rounded-lg font-label text-[11px] cursor-pointer whitespace-nowrap ${
                              redeemed
                                ? 'bg-emerald-600 text-white'
                                : unlocked
                                ? 'bg-[var(--pink-strong)] text-white'
                                : 'bg-[var(--paper-cream)] text-[var(--ink-muted)] border border-[var(--border-paper)]'
                            }`}
                          >
                            {redeemed ? 'Sudah ditukar' : 'Tandai ditukar'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 4: MODERASI TESTIMONI ================= */}
      {tab === 'testi' && (
        <div className="paper-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-title text-3xl text-[var(--cherry)]">
            Moderasi Lapak Testi ({testimonials.length})
          </h2>

          {testimonials.length === 0 ? (
            <p className="font-body text-base text-[var(--ink-muted)]">Belum ada testimoni masuk.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-xl p-4 border space-y-2.5 ${
                    t.status === 'pending'
                      ? 'bg-[var(--cream-note)] border-[var(--cream-note-border)]'
                      : 'bg-[var(--paper-blush)] border-[var(--border-paper)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-hand text-xl text-[var(--cherry)]">
                      {t.is_anonymous ? 'Anonymous 🌸' : t.name} · {t.app_name}
                    </span>
                    <span className="font-label text-[11px] uppercase text-[var(--ink-secondary)]">
                      {t.status === 'pending' ? 'Disembunyikan' : 'Tampil'}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < t.rating ? 'fill-[#FBBF24] text-[#F59E0B]' : 'text-[var(--ink-muted)]/40'
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-label text-[11px] text-[var(--ink-muted)]">
                      {formatDateId(t.created_at)}
                    </span>
                  </div>

                  <p className="font-body text-base text-[var(--ink-primary)]">&ldquo;{t.message}&rdquo;</p>

                  <div className="flex items-center gap-2 pt-1">
                    {t.status === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => handleApproveTesti(t.id, 'approved')}
                        className="min-h-[36px] px-3.5 rounded-lg bg-emerald-600 text-white font-label text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Tampilkan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApproveTesti(t.id, 'pending')}
                        className="min-h-[36px] px-3.5 rounded-lg bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-secondary)] font-label text-xs cursor-pointer"
                      >
                        Sembunyikan
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteTesti(t.id)}
                      className="min-h-[36px] px-3 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] font-label text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
