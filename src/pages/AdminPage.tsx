import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  Check,
  Gift,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Undo2,
} from 'lucide-react';
import { LOYCA_CONFIG } from '../config/loyca';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  LoycaCard,
  Testimonial,
  addStampAdmin,
  checkAdminSession,
  deleteTestimonialAdmin,
  getAllTestimonialsAdmin,
  listAllCustomersAdmin,
  lookupLoycaCard,
  removeLatestStampAdmin,
  signInAdmin,
  signOutAdmin,
  toggleRewardRedeemedAdmin,
  updateTestimonialStatusAdmin,
} from '../lib/dataService';
import { formatDateId } from '../utils/format';

export const AdminPage: React.FC = () => {
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Admin data
  const [customers, setCustomers] = useState<LoycaCard[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [activeCard, setActiveCard] = useState<LoycaCard | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [stampNote, setStampNote] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Camera QR Scanner state
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    checkAdminSession().then((ok) => {
      setAuthed(ok);
      if (ok) loadAdminData();
    });
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const loadAdminData = async () => {
    try {
      const [custs, testis] = await Promise.all([
        listAllCustomersAdmin(),
        getAllTestimonialsAdmin(),
      ]);
      setCustomers(custs);
      setTestimonials(testis);
      if (activeCard) {
        const updated = custs.find((c) => c.id === activeCard.id) || null;
        setActiveCard(updated);
      }
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Gagal memuat data admin.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInAdmin(email, password);
      setAuthed(true);
      await loadAdminData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login gagal.');
    }
  };

  const handleLogout = async () => {
    await stopScanner();
    await signOutAdmin();
    setAuthed(false);
    setActiveCard(null);
  };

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
    setStatusMsg('');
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
      setStatusMsg(
        e instanceof Error
          ? `Kamera belum bisa diakses: ${e.message}. Kamu tetap bisa ketik kode manual.`
          : 'Kamera tidak tersedia.'
      );
    }
  };

  const openCardByCode = async (codeRaw: string) => {
    const clean = codeRaw.trim().toUpperCase();
    if (!clean) return;
    setStatusMsg('');
    try {
      const found = await lookupLoycaCard(clean);
      if (!found) {
        setStatusMsg(`Kartu dengan kode ${clean} tidak ditemukan.`);
        return;
      }
      setActiveCard(found);
      setStatusMsg(`Kartu ${found.code} (@${found.username}) berhasil dibuka.`);
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Gagal mencari kartu.');
    }
  };

  const handleGiveStamp = async () => {
    if (!activeCard) return;
    try {
      await addStampAdmin(activeCard.id, stampNote || 'Order selesai');
      setStampNote('');
      await loadAdminData();
      setStatusMsg(`+1 stamp berhasil ditambahkan ke ${activeCard.code}!`);
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Gagal menambah stamp.');
    }
  };

  const handleUndoStamp = async () => {
    if (!activeCard || activeCard.stamps.length === 0) return;
    const latest = activeCard.stamps[0];
    try {
      await removeLatestStampAdmin(activeCard.id, latest.id);
      await loadAdminData();
      setStatusMsg(`1 stamp terakhir dihapus dari ${activeCard.code}.`);
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Gagal menghapus stamp.');
    }
  };

  const handleToggleReward = async (rewardKey: string, currentRedeemed: boolean) => {
    if (!activeCard) return;
    try {
      await toggleRewardRedeemedAdmin(activeCard.id, rewardKey, !currentRedeemed);
      await loadAdminData();
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Gagal mengubah status hadiah.');
    }
  };

  const handleApproveTesti = async (id: string, nextStatus: 'approved' | 'pending') => {
    try {
      await updateTestimonialStatusAdmin(id, nextStatus);
      await loadAdminData();
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Gagal update testimoni.');
    }
  };

  const handleDeleteTesti = async (id: string) => {
    try {
      await deleteTestimonialAdmin(id);
      await loadAdminData();
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Gagal menghapus testimoni.');
    }
  };

  if (!authed) {
    return (
      <div className="max-w-md mx-auto py-8">
        <form onSubmit={handleLogin} className="paper-card paper-lined rounded-2xl p-6 space-y-4">
          <div className="washi-tape washi-pink w-24 mx-auto -mt-8 mb-1" aria-hidden="true" />
          <div className="text-center space-y-1">
            <ShieldCheck className="w-10 h-10 text-[var(--cherry)] mx-auto" />
            <h1 className="font-title text-3xl text-[var(--cherry)]">Login Admin</h1>
            <p className="font-body text-base text-[var(--ink-secondary)]">
              {isSupabaseConfigured
                ? 'Masuk dengan akun admin Supabase kamu.'
                : 'Masukkan password admin untuk mengelola toko.'}
            </p>
          </div>

          {isSupabaseConfigured && (
            <label className="block space-y-1">
              <span className="font-hand text-lg">Email Admin</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="font-hand text-lg">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password admin"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
            />
          </label>

          {authError && (
            <p className="font-body text-sm text-[var(--cherry)] bg-[var(--pink-soft)] rounded-lg px-3 py-2">
              {authError}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold hover:bg-[var(--cherry)] cursor-pointer"
          >
            Masuk Panel Admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-title text-4xl text-[var(--cherry)] leading-tight">Panel Admin @ladybgug</h1>
          <p className="font-body text-base text-[var(--ink-secondary)]">
            Scan QR Loyca, beri stamp pelanggan, tandai hadiah, dan moderasi Lapak Testi.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[42px] px-4 rounded-xl bg-[var(--paper-blush)] border border-[var(--border-paper)] text-[var(--cherry)] font-body text-base flex items-center gap-2 cursor-pointer hover:bg-[var(--pink-soft)]"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-[var(--cream-note)] border border-[var(--cream-note-border)] px-4 py-2.5 font-body text-base text-[var(--ink-primary)]">
          {statusMsg}
        </div>
      )}

      {/* SECTION 1: SCAN QR & STAMP MANAGER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scanner + Manual Lookup */}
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

          {/* Customer quick list */}
          <div className="pt-2 border-t border-dashed border-[var(--border-paper)] space-y-2">
            <p className="font-label text-xs text-[var(--ink-muted)] uppercase">
              Pelanggan terdaftar ({customers.length})
            </p>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {customers.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCard(c)}
                  className={`w-full text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    activeCard?.id === c.id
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
                    {c.stamps.length}/{LOYCA_CONFIG.maxStamps}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Customer Stamp Control */}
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
                  <p className="font-body text-base text-[var(--ink-secondary)]">@{activeCard.username}</p>
                </div>
                <div className="text-right">
                  <p className="font-label text-xs text-[var(--ink-muted)]">Total Stamp</p>
                  <p className="font-title text-4xl text-[var(--cherry)]">
                    {activeCard.stamps.length}/{LOYCA_CONFIG.maxStamps}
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

              {/* Reward Redemption Controls */}
              <div className="space-y-2.5">
                <h4 className="font-hand text-xl text-[var(--ink-primary)] flex items-center gap-2">
                  <Gift className="w-5 h-5 text-[var(--cherry)]" />
                  Status Hadiah
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LOYCA_CONFIG.rewards.map((r) => {
                    const redeemed = activeCard.redeemed_rewards.includes(r.key);
                    const unlocked = activeCard.stamps.length >= r.stampsRequired;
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

      {/* SECTION 2: MODERASI TESTIMONI */}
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
                    {t.status === 'pending' ? 'Menunggu' : 'Tampil'}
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
                      Setujui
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
    </div>
  );
};
