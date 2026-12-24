import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Gift, Search, UserPlus, LogOut, Sparkles } from 'lucide-react';
import { LOYCA_CONFIG } from '../config/loyca';
import { LoycaCard, createLoycaCard, lookupLoycaCard } from '../lib/dataService';
import { formatDateId } from '../utils/format';
import { HighlighterText, STAMP_QR_DATA_URL, StampQrLogo } from '../components/BinderDecor';

const SAVED_CODE_KEY = 'awi_my_loyca_code_v1';

function readSavedCode(): string | null {
  try {
    return localStorage.getItem(SAVED_CODE_KEY);
  } catch {
    return null;
  }
}

function writeSavedCode(code: string) {
  try {
    localStorage.setItem(SAVED_CODE_KEY, code);
  } catch {
    // ignore storage errors
  }
}

function removeSavedCode() {
  try {
    localStorage.removeItem(SAVED_CODE_KEY);
  } catch {
    // ignore storage errors
  }
}

export const LoycaPage: React.FC = () => {
  const [card, setCard] = useState<LoycaCard | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Register form
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');

  // Lookup form
  const [lookupCode, setLookupCode] = useState('');

  useEffect(() => {
    const saved = readSavedCode();
    if (saved) {
      setLoading(true);
      lookupLoycaCard(saved)
        .then((res) => {
          if (res) setCard(res);
          else removeSavedCode();
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setError('');
    try {
      const created = await createLoycaCard(username, displayName);
      writeSavedCode(created.code);
      setCard(created);
      setUsername('');
      setDisplayName('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal membuat kartu Loyca.');
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setLoading(true);
    setError('');
    try {
      const found = await lookupLoycaCard(lookupCode);
      if (!found) {
        setError(`Kode "${lookupCode.toUpperCase()}" tidak ditemukan kak. Cek lagi ya!`);
      } else {
        writeSavedCode(found.code);
        setCard(found);
        setLookupCode('');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mencari kartu.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!card) return;
    setLoading(true);
    try {
      const fresh = await lookupLoycaCard(card.code);
      if (fresh) setCard(fresh);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchCard = () => {
    removeSavedCode();
    setCard(null);
    setError('');
  };

  const stampCount = card ? Math.max(card.stampCount || 0, card.stamps.length) : 0;

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-3">
          <StampQrLogo size={54} className="-rotate-6 drop-shadow-sm" />
          <h1 className="font-title text-4xl sm:text-5xl text-[var(--cherry)] rotate-[0.7deg] inline-block">
            <HighlighterText variant="yellow">{LOYCA_CONFIG.cardTitle}</HighlighterText>
          </h1>
        </div>
        <p className="font-body text-xl text-[var(--ink-secondary)]">
          {LOYCA_CONFIG.ruleText} Kumpulkan stamp &amp; tukar hadiah lucunya.
        </p>
      </div>

      {error && (
        <div className="max-w-xl mx-auto rounded-xl bg-[var(--pink-soft)] border border-[var(--cherry)]/40 px-4 py-2.5 text-center font-body text-base text-[var(--cherry)]">
          {error}
        </div>
      )}

      {/* If No Card Open Yet */}
      {!card ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Self Register */}
          <form
            onSubmit={handleRegister}
            className="paper-card paper-lined rounded-2xl p-6 space-y-4 -rotate-[0.6deg]"
          >
            <div className="washi-tape washi-pink w-24 mx-auto -mt-8 mb-2" aria-hidden="true" />
            <h2 className="font-hand text-2xl text-[var(--cherry)] flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Daftar Kartu Baru
            </h2>
            <p className="font-body text-base text-[var(--ink-secondary)]">
              Cukup masukkin username Twitter/X kamu, kartu loyalitas &amp; QR Code langsung jadi!
            </p>

            <label className="block space-y-1">
              <span className="font-hand text-lg text-[var(--ink-primary)]">
                Username Twitter/X <span className="text-[var(--cherry)]">*</span>
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="contoh: @namakamu"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-hand text-lg text-[var(--ink-primary)]">
                Nama panggilan <span className="font-body text-sm text-[var(--ink-muted)]">(opsional)</span>
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="contoh: Nadia"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold hover:bg-[var(--cherry)] transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Membuat kartu...' : 'Buat Kartu Loyca'}
            </button>
          </form>

          {/* Lookup Existing Code */}
          <form
            onSubmit={handleLookup}
            className="paper-card paper-dotted rounded-2xl p-6 space-y-4 rotate-[0.7deg] flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="washi-tape washi-mint w-24 mx-auto -mt-8 mb-2" aria-hidden="true" />
              <h2 className="font-hand text-2xl text-[var(--cherry)] flex items-center gap-2">
                <Search className="w-5 h-5" />
                Sudah Punya Kartu?
              </h2>
              <p className="font-body text-base text-[var(--ink-secondary)]">
                Masukkan kode kartumu (format <span className="font-label text-sm text-[var(--cherry)]">AWI-XXXX</span>)
                untuk melihat progres stamp.
              </p>

              <label className="block space-y-1">
                <span className="font-hand text-lg text-[var(--ink-primary)]">Kode Kartu</span>
                <input
                  type="text"
                  required
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                  placeholder="AWI-XXXX"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-label text-base uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-xl bg-[var(--mint-tab)] text-[var(--ink-primary)] border border-[var(--border-paper)] font-body text-lg font-bold hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Mencari...' : 'Buka Kartuku'}
            </button>
          </form>
        </div>
      ) : (
        /* Active Loyalty Card View */
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Stamp Card */}
            <div className="lg:col-span-7 paper-card rounded-3xl p-5 sm:p-7 space-y-5 relative">
              <div className="washi-tape washi-pink w-28 mx-auto -mt-8 mb-1 -rotate-1" aria-hidden="true" />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-label text-xs text-[var(--ink-muted)] uppercase">Pemilik kartu</p>
                  <h2 className="font-title text-3xl text-[var(--cherry)] leading-tight">
                    {card.display_name || card.username}
                  </h2>
                  <p className="font-body text-lg text-[var(--ink-secondary)]">@{card.username}</p>
                </div>

                <div className="text-right">
                  <p className="font-label text-xs text-[var(--ink-muted)]">Progres</p>
                  <p className="font-title text-4xl text-[var(--cherry)] leading-none">
                    {Math.min(stampCount, LOYCA_CONFIG.maxStamps)}/{LOYCA_CONFIG.maxStamps}
                  </p>
                  {stampCount > LOYCA_CONFIG.maxStamps && (
                    <p className="font-label text-[11px] text-[var(--ink-secondary)]">
                      Total: {stampCount} stamp
                    </p>
                  )}
                </div>
              </div>

              {/* 15 Circle Stamp Grid */}
              <div className="grid grid-cols-5 gap-3 py-3 px-2 rounded-2xl bg-[var(--paper-blush)] border border-dashed border-[var(--pink-mid)]">
                {Array.from({ length: LOYCA_CONFIG.maxStamps }).map((_, idx) => {
                  const num = idx + 1;
                  const filled = stampCount >= num;
                  const isMilestone = LOYCA_CONFIG.rewards.some((r) => r.stampsRequired === num);

                  return (
                    <div
                      key={num}
                      className={`relative aspect-square rounded-full flex items-center justify-center border-2 transition-all ${
                        filled
                          ? 'bg-[var(--pink-strong)] border-[var(--cherry)] text-white stamp-pop shadow-sm'
                          : isMilestone
                          ? 'bg-[var(--cream-note)] border-[var(--cream-note-border)] text-[var(--cherry)]'
                          : 'bg-[var(--paper-cream)] border-[var(--border-paper)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {filled ? (
                        <Check className="w-6 h-6 stroke-[3]" />
                      ) : isMilestone ? (
                        <Gift className="w-5 h-5" />
                      ) : (
                        <span className="font-label text-xs">{num}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="min-h-[40px] px-4 rounded-xl bg-[var(--pink-soft)] text-[var(--cherry)] font-body text-base cursor-pointer hover:brightness-95"
                >
                  {loading ? 'Menyegarkan...' : 'Refresh progres'}
                </button>
                <button
                  type="button"
                  onClick={handleSwitchCard}
                  className="min-h-[40px] px-4 rounded-xl text-[var(--ink-muted)] hover:text-[var(--cherry)] font-body text-base flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Ganti / buat kartu lain
                </button>
              </div>
            </div>

            {/* QR Code Polaroid */}
            <div className="lg:col-span-5 relative paper-card rounded-3xl p-6 text-center space-y-4 rotate-[1deg]">
              <div className="washi-tape washi-cream w-24 mx-auto -mt-8 mb-1 rotate-2" aria-hidden="true" />
              <StampQrLogo size={62} className="absolute -bottom-3 -right-3 rotate-12 drop-shadow-md" />
              <p className="font-hand text-xl text-[var(--ink-primary)]">
                Tunjukkan / kirim kode QR ini ke admin ya kak!
              </p>
              <div className="inline-flex p-4 rounded-2xl bg-white border-2 border-[var(--pink-soft)] shadow-sm">
                <QRCodeSVG
                  value={card.code}
                  size={180}
                  fgColor="#3b1c2a"
                  level="H"
                  imageSettings={{
                    src: STAMP_QR_DATA_URL,
                    x: undefined,
                    y: undefined,
                    height: 38,
                    width: 38,
                    excavate: true,
                  }}
                />
              </div>
              <div>
                <p className="font-label text-xs text-[var(--ink-muted)] uppercase">Kode unik kamu</p>
                <p className="font-label text-2xl font-bold text-[var(--cherry)] tracking-widest mt-0.5">
                  {card.code}
                </p>
                <p className="font-body text-sm text-[var(--ink-muted)] mt-1">
                  Dibuat {formatDateId(card.created_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Tiered Rewards List */}
          <div className="paper-card paper-lined rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-title text-3xl text-[var(--cherry)] flex items-center gap-2">
              <Sparkles className="w-6 h-6" />
              Hadiah Bertahap
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {LOYCA_CONFIG.rewards.map((reward) => {
                const redeemed = card.redeemed_rewards.includes(reward.key);
                const remaining = Math.max(0, reward.stampsRequired - stampCount);
                const unlocked = remaining === 0;

                return (
                  <div
                    key={reward.key}
                    className={`rounded-xl p-4 border flex items-start justify-between gap-3 ${
                      redeemed
                        ? 'bg-[var(--mint-tab)]/75 border-[var(--border-paper)]'
                        : unlocked
                        ? 'bg-[var(--cream-note)] border-[var(--cream-note-border)]'
                        : 'bg-[var(--paper-blush)] border-[var(--border-paper)]'
                    }`}
                  >
                    <div>
                      <p className="font-label text-xs text-[var(--cherry)]">
                        Stamp ke-{reward.stampsRequired}
                      </p>
                      <p className="font-hand text-2xl text-[var(--ink-primary)] leading-tight">
                        {reward.title}
                      </p>
                      <p className="font-body text-sm text-[var(--ink-secondary)] mt-0.5">
                        {reward.description}
                      </p>
                    </div>

                    <span
                      className={`font-label text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 border ${
                        redeemed
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : unlocked
                          ? 'bg-[var(--pink-strong)] text-white border-[var(--pink-strong)]'
                          : 'bg-[var(--paper-cream)] text-[var(--ink-muted)] border-[var(--border-paper)]'
                      }`}
                    >
                      {redeemed
                        ? 'Sudah ditukar'
                        : unlocked
                        ? 'Siap ditukar!'
                        : `Tinggal ${remaining} lagi`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stamp History */}
          {card.stamps.length > 0 && (
            <div className="paper-card rounded-2xl p-5 space-y-2">
              <h3 className="font-hand text-xl text-[var(--cherry)]">Riwayat Stamp</h3>
              <ul className="divide-y divide-[var(--border-paper)]">
                {card.stamps.map((s) => (
                  <li key={s.id} className="py-2 flex items-center justify-between gap-2 text-base font-body">
                    <span className="text-[var(--ink-primary)]">• {s.note || 'Transaksi selesai'}</span>
                    <span className="font-label text-xs text-[var(--ink-muted)] shrink-0">
                      {formatDateId(s.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
