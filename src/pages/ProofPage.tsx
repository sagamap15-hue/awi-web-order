import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Pencil,
  Receipt,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Product } from '../data/products';
import {
  ProofItem,
  ProofType,
  checkIsUserAdmin,
  createProofAdmin,
  deleteProofAdmin,
  subscribeAuth,
  updateProofAdmin,
  uploadProofImage,
} from '../lib/dataService';
import { formatDateId } from '../utils/format';
import { HighlighterText } from '../components/BinderDecor';

interface ProofPageProps {
  proofs: ProofItem[];
  loading: boolean;
  products?: Product[];
  onNavigateAdminProof?: () => void;
  onShowToast?: (msg: string) => void;
}

interface ProofFormState {
  editingId: string | null;
  type: ProofType;
  title: string;
  appName: string;
  caption: string;
  imageUrl: string;
}

function emptyProofForm(defaultType: ProofType = 'tf'): ProofFormState {
  return {
    editingId: null,
    type: defaultType,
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

export const ProofPage: React.FC<ProofPageProps> = ({
  proofs,
  loading,
  products = [],
  onNavigateAdminProof,
  onShowToast,
}) => {
  const [filter, setFilter] = useState<'all' | ProofType>('all');
  const [selected, setSelected] = useState<ProofItem | null>(null);

  // Admin inline edit state
  const [isAdmin, setIsAdmin] = useState(false);
  const [proofForm, setProofForm] = useState<ProofFormState | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProof, setSavingProof] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusTone, setStatusTone] = useState<'ok' | 'err'>('ok');

  useEffect(() => {
    const unsub = subscribeAuth(async (user) => {
      if (user) {
        const ok = await checkIsUserAdmin(user);
        setIsAdmin(ok);
      } else {
        setIsAdmin(false);
        setProofForm(null);
      }
    });
    return () => unsub();
  }, []);

  const flash = (msg: string, tone: 'ok' | 'err' = 'ok') => {
    setStatusMsg(msg);
    setStatusTone(tone);
    if (tone === 'ok' && onShowToast) onShowToast(msg);
  };

  const counts = useMemo(
    () => ({
      all: proofs.length,
      tf: proofs.filter((p) => p.type === 'tf').length,
      login: proofs.filter((p) => p.type === 'login').length,
    }),
    [proofs]
  );

  const filtered = useMemo(() => {
    if (filter === 'all') return proofs;
    return proofs.filter((p) => p.type === filter);
  }, [proofs, filter]);

  const handleOpenAdd = () => {
    if (!isAdmin) {
      if (onNavigateAdminProof) onNavigateAdminProof();
      else window.location.hash = '#/admin?tab=proof';
      return;
    }
    setStatusMsg('');
    setConfirmDeleteId(null);
    setProofForm(emptyProofForm(filter === 'login' ? 'login' : 'tf'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdit = (item: ProofItem) => {
    setSelected(null);
    setStatusMsg('');
    setConfirmDeleteId(null);
    setProofForm({
      editingId: item.id,
      type: item.type,
      title: item.title,
      appName: item.appName || '',
      caption: item.caption || '',
      imageUrl: item.imageUrl,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !proofForm) return;
    setUploadingImage(true);
    setStatusMsg('');
    try {
      const url = await uploadProofImage(file);
      setProofForm((prev) => (prev ? { ...prev, imageUrl: url } : prev));
      flash('Foto berhasil di-upload!');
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
    setStatusMsg('');
    try {
      if (proofForm.editingId) {
        await updateProofAdmin(proofForm.editingId, {
          type: proofForm.type,
          title: proofForm.title,
          appName: proofForm.appName,
          caption: proofForm.caption,
          imageUrl: proofForm.imageUrl,
        });
        flash('Proof berhasil diperbarui & langsung tampil real-time!');
      } else {
        await createProofAdmin({
          type: proofForm.type,
          title: proofForm.title,
          appName: proofForm.appName,
          caption: proofForm.caption,
          imageUrl: proofForm.imageUrl,
        });
        flash('Proof baru berhasil ditambahkan & langsung tampil real-time!');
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
      setConfirmDeleteId(null);
      if (selected?.id === id) setSelected(null);
      flash('Proof berhasil dihapus.');
    } catch (err) {
      flash(`Gagal menghapus proof: ${parseFriendlyError(err)}`, 'err');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-title text-4xl sm:text-5xl text-[var(--cherry)] -rotate-1 inline-block">
          <HighlighterText variant="pink">Proof @ladybgug</HighlighterText>
        </h1>
        <p className="font-body text-xl text-[var(--ink-secondary)] max-w-xl mx-auto">
          Kumpulan bukti transfer (TF) dan bukti login berhasil pembeli — real-time &amp; amanah ya kak!
        </p>
      </div>

      {/* Filter Tabs + Edit / Tambah Action */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`min-h-[42px] px-4 rounded-xl font-hand text-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
            filter === 'all'
              ? 'bg-[var(--pink-strong)] text-white border-[var(--pink-strong)] shadow-sm -translate-y-0.5'
              : 'bg-[var(--paper-cream)] text-[var(--ink-secondary)] border-[var(--border-paper)] hover:-translate-y-0.5'
          }`}
        >
          <Camera className="w-4 h-4" />
          Semua ({counts.all})
        </button>

        <button
          type="button"
          onClick={() => setFilter('tf')}
          className={`min-h-[42px] px-4 rounded-xl font-hand text-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
            filter === 'tf'
              ? 'bg-[var(--pink-strong)] text-white border-[var(--pink-strong)] shadow-sm -translate-y-0.5'
              : 'bg-[var(--cream-note)] text-[var(--ink-primary)] border-[var(--cream-note-border)] hover:-translate-y-0.5'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Bukti TF ({counts.tf})
        </button>

        <button
          type="button"
          onClick={() => setFilter('login')}
          className={`min-h-[42px] px-4 rounded-xl font-hand text-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
            filter === 'login'
              ? 'bg-[var(--pink-strong)] text-white border-[var(--pink-strong)] shadow-sm -translate-y-0.5'
              : 'bg-[var(--mint-tab)] text-[var(--ink-primary)] border-[var(--border-paper)] hover:-translate-y-0.5'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          Bukti Login ({counts.login})
        </button>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="min-h-[42px] px-4 rounded-xl font-hand text-lg border border-dashed border-[var(--pink-strong)] bg-[var(--paper-cream)] text-[var(--cherry)] hover:bg-[var(--pink-soft)] hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
        >
          {isAdmin ? <ImagePlus className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
          {isAdmin ? 'Tambah Proof' : 'Edit Proof'}
        </button>
      </div>

      {statusMsg && (
        <div
          className={`max-w-2xl mx-auto rounded-xl px-4 py-2.5 font-body text-base border text-center ${
            statusTone === 'err'
              ? 'bg-[var(--pink-soft)] border-[var(--cherry)]/40 text-[var(--cherry)]'
              : 'bg-[var(--mint-tab)] border-[var(--border-paper)] text-[var(--ink-primary)]'
          }`}
        >
          {statusMsg}
        </div>
      )}

      {/* Inline Add / Edit Proof Form (Admin Only) */}
      {isAdmin && proofForm && (
        <form
          onSubmit={handleSaveProof}
          className="max-w-3xl mx-auto paper-card rounded-2xl p-5 sm:p-6 space-y-4 border-2 border-[var(--pink-strong)]"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[var(--border-paper)]">
            <h2 className="font-title text-2xl sm:text-3xl text-[var(--cherry)]">
              {proofForm.editingId ? 'Edit Proof' : 'Tambah Proof Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setProofForm(null)}
              aria-label="Tutup form"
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
                  list="proof-page-app-list"
                  value={proofForm.appName}
                  onChange={(e) => setProofForm({ ...proofForm, appName: e.target.value })}
                  placeholder="misal: Netflix, CapCut, Spotify"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] font-body text-base"
                />
                <datalist id="proof-page-app-list">
                  {products.map((p) => (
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
                      onChange={handleUploadFile}
                      className="hidden"
                    />
                  </label>
                  <span className="font-body text-sm text-[var(--ink-muted)]">
                    atau tempel link gambar HTTPS:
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

      {/* Polaroid Proof Grid */}
      {loading ? (
        <div className="text-center py-14">
          <p className="font-body text-xl text-[var(--ink-muted)]">Memuat galeri proof...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="max-w-lg mx-auto text-center py-14 px-6 paper-card rounded-2xl border-2 border-dashed border-[var(--pink-mid)] space-y-3">
          <ShieldCheck className="w-10 h-10 text-[var(--cherry)] mx-auto" />
          <p className="font-hand text-2xl text-[var(--ink-primary)]">
            Belum ada foto proof di kategori ini nih kak
          </p>
          <p className="font-body text-base text-[var(--ink-secondary)]">
            Bukti transfer dan login berhasil yang di-upload admin akan otomatis muncul real-time di sini!
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={handleOpenAdd}
              className="min-h-[44px] px-5 rounded-xl bg-[var(--pink-strong)] text-white font-body text-base font-bold inline-flex items-center gap-2 hover:bg-[var(--cherry)] cursor-pointer shadow-sm"
            >
              {isAdmin ? <ImagePlus className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
              {isAdmin ? 'Tambah Proof Pertama' : 'Login Admin untuk Edit'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => {
            const rot = idx % 3 === 0 ? '-1.2deg' : idx % 3 === 1 ? '1deg' : '-0.5deg';
            const isTf = item.type === 'tf';
            return (
              <article
                key={item.id}
                style={{ transform: `rotate(${rot})` }}
                onClick={() => setSelected(item)}
                className="group relative paper-card rounded-2xl p-3.5 pb-4 flex flex-col gap-3 hover:!rotate-0 hover:-translate-y-1 transition-all cursor-pointer"
              >
                <div
                  className={`washi-tape ${
                    isTf ? 'washi-cream' : 'washi-mint'
                  } w-20 mx-auto -mt-6 mb-0.5`}
                  aria-hidden="true"
                />

                {/* Proof Image */}
                <div className="relative rounded-xl overflow-hidden bg-[var(--pink-soft)] border border-[var(--border-paper)] aspect-[4/5]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg font-label text-[11px] font-bold shadow-sm border ${
                      isTf
                        ? 'bg-[var(--cream-note)] text-[var(--ink-primary)] border-[var(--cream-note-border)]'
                        : 'bg-[var(--mint-tab)] text-[var(--ink-primary)] border-[var(--border-paper)]'
                    }`}
                  >
                    {isTf ? 'Bukti TF' : 'Bukti Login'}
                  </span>
                </div>

                {/* Caption Info */}
                <div className="space-y-1 px-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-hand text-xl text-[var(--cherry)] leading-tight line-clamp-1">
                      {item.title}
                    </h2>
                    <span className="font-label text-[10px] text-[var(--ink-muted)] whitespace-nowrap shrink-0 pt-1">
                      {formatDateId(item.createdAt)}
                    </span>
                  </div>

                  {item.appName && (
                    <p className="font-label text-[11px] text-[var(--ink-secondary)]">
                      {item.appName}
                    </p>
                  )}

                  {item.caption && (
                    <p className="font-body text-base text-[var(--ink-primary)] leading-snug line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </div>

                {/* Inline Admin Controls */}
                {isAdmin && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2 pt-2 border-t border-dashed border-[var(--border-paper)]"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="flex-1 min-h-[36px] rounded-lg bg-[var(--cream-note)] border border-[var(--cream-note-border)] text-[var(--ink-primary)] font-label text-xs flex items-center justify-center gap-1 cursor-pointer hover:brightness-95"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>

                    {confirmDeleteId === item.id ? (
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
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] px-2 rounded-lg bg-[var(--paper-blush)] font-label text-[11px] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Hapus ${item.title}`}
                        className="min-h-[36px] px-3 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] cursor-pointer hover:brightness-95"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg paper-card rounded-3xl p-4 sm:p-5 space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup preview"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[var(--paper-cream)]/95 border border-[var(--border-paper)] text-[var(--cherry)] flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition-transform"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="rounded-2xl overflow-hidden bg-[var(--paper-blush)] border border-[var(--border-paper)]">
              <img
                src={selected.imageUrl}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[65vh] object-contain mx-auto"
              />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-lg font-label text-[11px] font-bold border ${
                    selected.type === 'tf'
                      ? 'bg-[var(--cream-note)] text-[var(--ink-primary)] border-[var(--cream-note-border)]'
                      : 'bg-[var(--mint-tab)] text-[var(--ink-primary)] border-[var(--border-paper)]'
                  }`}
                >
                  {selected.type === 'tf' ? 'Bukti Transfer' : 'Bukti Login Berhasil'}
                </span>
                <span className="font-label text-[11px] text-[var(--ink-muted)]">
                  {formatDateId(selected.createdAt)}
                </span>
              </div>
              <h3 className="font-hand text-2xl text-[var(--cherry)] leading-tight">
                {selected.title}
              </h3>
              {selected.appName && (
                <p className="font-label text-xs text-[var(--ink-secondary)]">
                  Aplikasi: {selected.appName}
                </p>
              )}
              {selected.caption && (
                <p className="font-body text-base text-[var(--ink-primary)] pt-0.5">
                  {selected.caption}
                </p>
              )}
            </div>

            {isAdmin && (
              <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-[var(--border-paper)]">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(selected)}
                  className="min-h-[38px] px-4 rounded-xl bg-[var(--cream-note)] border border-[var(--cream-note-border)] font-label text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Proof Ini
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
