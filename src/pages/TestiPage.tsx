import React, { useEffect, useState } from 'react';
import { Star, Send, CheckCircle2, EyeOff, Camera } from 'lucide-react';
import { PRODUCTS, Product } from '../data/products';
import { Testimonial, getApprovedTestimonials, submitTestimonial } from '../lib/dataService';
import { formatDateId } from '../utils/format';
import { HighlighterText, PaperclipIcon } from '../components/BinderDecor';

interface TestiPageProps {
  products?: Product[];
  onNavigateProof?: () => void;
}

export const TestiPage: React.FC<TestiPageProps> = ({ products = PRODUCTS, onNavigateProof }) => {
  const [list, setList] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [appName, setAppName] = useState(products[0]?.name || 'Netflix');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const loadTestimonials = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getApprovedTestimonials();
      setList(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat testimoni.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    if (!isAnonymous && !name.trim()) return;

    setSubmitting(true);
    setError('');
    try {
      await submitTestimonial({
        name: isAnonymous ? 'Anonymous' : name.trim(),
        app_name: appName,
        rating,
        message: message.trim(),
        is_anonymous: isAnonymous,
      });
      setName('');
      setMessage('');
      setRating(5);
      setIsAnonymous(false);
      setSubmittedNotice(true);
      await loadTestimonials();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengirim testi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-title text-4xl sm:text-5xl text-[var(--cherry)] -rotate-1 inline-block">
          <HighlighterText variant="pink">Lapak Testi</HighlighterText>
        </h1>
        <p className="font-body text-xl text-[var(--ink-secondary)]">
          Cerita manis dari kakak-kakak yang udah jajan di @ladybgug!
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              if (onNavigateProof) onNavigateProof();
              else window.location.hash = '#/proof';
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--cream-note)] border border-dashed border-[var(--pink-mid)] text-[var(--cherry)] font-label text-xs sm:text-sm hover:-translate-y-0.5 transition-transform shadow-sm cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Lihat Proof TF &amp; Login</span>
          </button>
        </div>
      </div>

      {/* Form Kirim Testi */}
      <form
        onSubmit={handleSubmit}
        className="relative max-w-2xl mx-auto paper-card paper-lined rounded-2xl p-5 sm:p-7 space-y-4"
      >
        <div className="washi-tape washi-cream w-24 mx-auto -mt-8 mb-2 rotate-1" aria-hidden="true" />
        <PaperclipIcon className="absolute -top-4 left-5 text-[var(--ink-muted)] -rotate-6" />

        <h2 className="font-hand text-2xl text-[var(--cherry)]">Tulis testimonimu di sini ya kak</h2>

        {submittedNotice && (
          <div className="rounded-xl bg-[var(--mint-tab)] border border-[var(--border-paper)] p-3.5 flex items-start gap-2.5 font-body text-base text-[var(--ink-primary)]">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
            <p>
              Makasih banyak kak! Testimonimu sudah berhasil dikirim dan langsung tampil di Lapak Testi.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="font-hand text-lg text-[var(--ink-primary)]">
              Nama {!isAnonymous && <span className="text-[var(--cherry)]">*</span>}
            </span>
            <input
              type="text"
              disabled={isAnonymous}
              required={!isAnonymous}
              value={isAnonymous ? '' : name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isAnonymous ? 'Akan tampil Anonymous 🌸' : 'Nama panggilan kamu'}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-hand text-lg text-[var(--ink-primary)]">Aplikasi yang dibeli</span>
            <select
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
              <option value="Lainnya">Lainnya</option>
            </select>
          </label>
        </div>

        {/* Anonymous Toggle */}
        <label className="flex items-center gap-3 p-3 rounded-xl bg-[var(--paper-blush)] border border-dashed border-[var(--pink-mid)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="w-5 h-5 accent-[var(--pink-strong)] rounded cursor-pointer"
          />
          <EyeOff className="w-4 h-4 text-[var(--cherry)] shrink-0" />
          <span className="font-body text-base text-[var(--ink-primary)]">
            Kirim sebagai anonymous (tampil sebagai <strong>Anonymous 🌸</strong>, nama disembunyikan)
          </span>
        </label>

        {/* Star Rating */}
        <div className="space-y-1">
          <span className="font-hand text-lg text-[var(--ink-primary)] block">Rating</span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Beri rating ${star} bintang`}
                className="min-w-[42px] min-h-[42px] rounded-xl flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= rating
                      ? 'fill-[#FBBF24] text-[#F59E0B]'
                      : 'text-[var(--ink-muted)]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1">
          <span className="font-hand text-lg text-[var(--ink-primary)]">
            Isi testimoni <span className="text-[var(--cherry)]">*</span>
          </span>
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ceritain pengalaman ordernya di sini kak..."
            className="w-full p-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
          />
        </label>

        {error && (
          <p className="font-body text-sm text-[var(--cherry)] bg-[var(--pink-soft)] rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold flex items-center justify-center gap-2 hover:bg-[var(--cherry)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
        >
          <Send className="w-5 h-5" />
          {submitting ? 'Mengirim...' : 'Kirim Testimoni'}
        </button>
      </form>

      {/* Wall of Approved Polaroid Testimonials */}
      <div className="space-y-4">
        <h2 className="font-hand text-2xl sm:text-3xl text-[var(--ink-primary)] text-center">
          Kata pembeli kami ({list.length})
        </h2>

        {loading ? (
          <p className="text-center font-body text-lg text-[var(--ink-muted)] py-8">
            Memuat catatan testimoni...
          </p>
        ) : list.length === 0 ? (
          <div className="text-center py-12 paper-card rounded-2xl">
            <p className="font-hand text-2xl text-[var(--ink-secondary)]">
              Belum ada testimoni yang tampil — jadi yang pertama yuk kak!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((t, idx) => {
              const rot = idx % 3 === 0 ? '-1.2deg' : idx % 3 === 1 ? '1deg' : '-0.6deg';
              const sticky = idx % 2 === 1;
              return (
                <article
                  key={t.id}
                  style={{ transform: `rotate(${rot})` }}
                  className={`relative rounded-2xl p-5 flex flex-col justify-between gap-3 hover:!rotate-0 hover:-translate-y-1 transition-all ${
                    sticky ? 'sticky-note' : 'paper-card'
                  }`}
                >
                  <div
                    className={`washi-tape ${
                      idx % 3 === 0 ? 'washi-pink' : idx % 3 === 1 ? 'washi-mint' : 'washi-cream'
                    } w-20 mx-auto -mt-7 mb-1`}
                    aria-hidden="true"
                  />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5" aria-label={`Rating ${t.rating} dari 5`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < t.rating
                                ? 'fill-[#FBBF24] text-[#F59E0B]'
                                : 'text-[var(--ink-muted)]/40'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-label text-[11px] text-[var(--ink-muted)]">
                        {formatDateId(t.created_at)}
                      </span>
                    </div>

                    <p className="font-body text-lg text-[var(--ink-primary)] leading-snug">
                      &ldquo;{t.message}&rdquo;
                    </p>
                  </div>

                  <div className="pt-2 border-t border-dashed border-[var(--border-paper)] flex items-baseline justify-between gap-2">
                    <span className="font-hand text-xl text-[var(--cherry)]">
                      {t.is_anonymous ? 'Anonymous 🌸' : t.name}
                    </span>
                    <span className="font-label text-xs text-[var(--ink-secondary)]">
                      {t.app_name}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
