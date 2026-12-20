import React, { useState } from 'react';
import { Send, MessageCircle, AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/store';
import { formatRupiah } from '../utils/format';
import { CartItem } from './CartDrawer';
import { HighlighterText, PaperclipIcon } from './BinderDecor';

interface OrderFormSectionProps {
  cartItems: CartItem[];
  onRemoveCartItem: (key: string) => void;
  onOpenCart: () => void;
  selectedQuickNote?: string;
}

export const OrderFormSection: React.FC<OrderFormSectionProps> = ({
  cartItems,
  onRemoveCartItem,
  onOpenCart,
  selectedQuickNote,
}) => {
  const [nama, setNama] = useState('');
  const [merkDevice, setMerkDevice] = useState('');
  const [kota, setKota] = useState('');
  const [loginVia, setLoginVia] = useState<'Web' | 'App'>('Web');
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const total = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const buildOrderMessage = () => {
    const baseLines = [
      'Form pembelian apk premium',
      `Nama: ${nama.trim()}`,
      `Merk Device: ${merkDevice.trim()}`,
      `Kota: ${kota.trim()}`,
      `Login Web/App: ${loginVia}`,
      `Email (opsional): ${email.trim() || '-'}`,
    ];

    if (cartItems.length > 0) {
      baseLines.push('', 'Daftar Pesanan:');
      cartItems.forEach((item, idx) => {
        baseLines.push(
          `${idx + 1}. ${item.productName} (${item.groupName} - ${item.duration}) x${item.qty} = ${formatRupiah(
            item.price * item.qty
          )}`
        );
      });
      baseLines.push(`Total: ${formatRupiah(total)}`);
    } else if (selectedQuickNote) {
      baseLines.push('', `Pesanan: ${selectedQuickNote}`);
    }

    return baseLines.join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !merkDevice.trim() || !kota.trim()) {
      setErrorMsg('Isi dulu Nama, Merk Device, dan Kota ya kak sebelum kirim ke WhatsApp.');
      return;
    }
    setErrorMsg('');
    window.open(buildWhatsAppUrl(buildOrderMessage()), '_blank', 'noopener,noreferrer');
  };

  const handleChat1Stock = () => {
    const lines =
      cartItems.length > 0
        ? cartItems.map(
            (i, idx) => `${idx + 1}. ${i.productName} (${i.groupName} - ${i.duration}) x${i.qty}`
          )
        : [selectedQuickNote || '- (sebutkan aplikasi yang diinginkan)'];
    const msg = ['Halo kak, mau tanya stok dulu ya', '', ...lines, '', 'Apa ready kak?'].join('\n');
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="order-form-section" className="scroll-mt-20 space-y-6">
      {/* Section Heading */}
      <div className="text-center space-y-1">
        <h2 className="font-title text-3xl sm:text-4xl text-[var(--cherry)] -rotate-1 inline-block">
          <HighlighterText variant="pink">Form Order (Chat 2)</HighlighterText>
        </h2>
        <p className="font-body text-lg text-[var(--ink-secondary)]">
          Isi form ini <strong>setelah stok dikonfirmasi ready</strong> lewat Chat 1 ya kak!
        </p>
      </div>

      {/* Prominent Sticky Note Warning */}
      <div className="relative max-w-3xl mx-auto sticky-note rounded-xl p-4 sm:p-5 -rotate-[0.6deg]">
        <div className="washi-tape washi-pink w-24 mx-auto -mt-7 mb-2 -rotate-2" aria-hidden="true" />
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-[var(--cherry)] shrink-0 mt-0.5" />
          <div>
            <p className="font-hand text-xl sm:text-2xl text-[var(--cherry)] leading-snug">
              Wajib isi format monitor dan kirim SS 1x23 jam setelah akun dikirim ya.
            </p>
            <p className="font-body text-sm sm:text-base text-[var(--ink-secondary)] mt-1">
              Supaya garansi tetap aktif dan akun aman dipakai sesuai ketentuan.
            </p>
          </div>
        </div>
      </div>

      {/* Two-column Binder Form Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 relative paper-card paper-lined rounded-2xl p-5 sm:p-7 space-y-4"
        >
          <PaperclipIcon className="absolute -top-4 right-5 text-[var(--ink-muted)] rotate-6" />

          {/* Summary of Selected Cart Items */}
          <div className="rounded-xl bg-[var(--paper-blush)] border border-dashed border-[var(--pink-mid)] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs uppercase text-[var(--cherry)]">
                Ringkasan Keranjang ({cartItems.reduce((s, i) => s + i.qty, 0)} item)
              </span>
              <button
                type="button"
                onClick={onOpenCart}
                className="font-body text-sm underline text-[var(--cherry)] cursor-pointer"
              >
                Kelola keranjang
              </button>
            </div>
            {cartItems.length === 0 ? (
              <p className="font-body text-sm text-[var(--ink-muted)]">
                {selectedQuickNote
                  ? `Pilihan cepat: ${selectedQuickNote}`
                  : 'Belum ada item di keranjang. Kamu bisa pilih dulu dari daftar harga di atas.'}
              </p>
            ) : (
              <ul className="space-y-1.5">
                {cartItems.map((item) => (
                  <li key={item.key} className="flex items-center justify-between gap-2 text-sm font-body">
                    <span className="text-[var(--ink-primary)] truncate">
                      • {item.productName} — {item.groupName} ({item.duration}) ×{item.qty}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-label text-xs text-[var(--cherry)]">
                        {formatRupiah(item.price * item.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveCartItem(item.key)}
                        aria-label={`Hapus ${item.productName}`}
                        className="text-[var(--ink-muted)] hover:text-[var(--cherry)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
                <li className="pt-1 border-t border-[var(--border-paper)] flex justify-between font-label text-sm text-[var(--cherry)]">
                  <span>Total</span>
                  <span>{formatRupiah(total)}</span>
                </li>
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="font-hand text-lg text-[var(--ink-primary)]">
                Nama <span className="text-[var(--cherry)]">*</span>
              </span>
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama panggilan kamu"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-hand text-lg text-[var(--ink-primary)]">
                Merk Device <span className="text-[var(--cherry)]">*</span>
              </span>
              <input
                type="text"
                required
                value={merkDevice}
                onChange={(e) => setMerkDevice(e.target.value)}
                placeholder="Contoh: Laptop Asus / iPhone 13"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="font-hand text-lg text-[var(--ink-primary)]">
                Kota <span className="text-[var(--cherry)]">*</span>
              </span>
              <input
                type="text"
                required
                value={kota}
                onChange={(e) => setKota(e.target.value)}
                placeholder="Contoh: Palembang"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
              />
            </label>

            <div className="space-y-1">
              <span className="font-hand text-lg text-[var(--ink-primary)] block">
                Login Web / App <span className="text-[var(--cherry)]">*</span>
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['Web', 'App'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLoginVia(opt)}
                    className={`min-h-[44px] rounded-xl font-label text-sm border transition-all cursor-pointer ${
                      loginVia === opt
                        ? 'bg-[var(--pink-strong)] text-white border-[var(--pink-strong)] shadow-sm'
                        : 'bg-[var(--paper-cream)] text-[var(--ink-secondary)] border-[var(--border-paper)] hover:bg-[var(--pink-soft)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="font-hand text-lg text-[var(--ink-primary)]">
              Email <span className="font-body text-sm text-[var(--ink-muted)]">(opsional)</span>
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email kamu untuk sistem invite"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)]"
            />
            <span className="font-body text-xs text-[var(--ink-muted)] block">
              Untuk sistem invite seperti Canva, MS 365, dll
            </span>
          </label>

          {errorMsg && (
            <p className="text-sm font-body text-[var(--cherry)] bg-[var(--pink-soft)]/70 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleChat1Stock}
              className="flex-1 min-h-[48px] rounded-xl bg-[var(--mint-tab)] text-[var(--ink-primary)] border border-[var(--border-paper)] font-body text-lg font-bold flex items-center justify-center gap-2 hover:-translate-y-0.5 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              Belum tanya stok? Chat 1
            </button>

            <button
              type="submit"
              className="flex-[1.3] min-h-[48px] rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold flex items-center justify-center gap-2 hover:bg-[var(--cherry)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer shadow-sm"
            >
              <Send className="w-5 h-5" />
              Kirim ke WhatsApp
            </button>
          </div>
        </form>

        {/* Right Side: Example & Sticker Notes */}
        <div className="lg:col-span-5 space-y-4">
          {/* Example Card */}
          <div className="paper-card paper-dotted rounded-2xl p-5 rotate-[0.8deg] space-y-2.5">
            <div className="washi-tape washi-mint w-24 -mt-7 mb-1 rotate-1" aria-hidden="true" />
            <h3 className="font-hand text-xl text-[var(--cherry)] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Contoh pengisian:
            </h3>
            <ul className="font-body text-[15px] text-[var(--ink-secondary)] space-y-1.5 leading-snug">
              <li>
                <span className="font-label text-xs text-[var(--cherry)]">Nama:</span> nama panggilan kamu
              </li>
              <li>
                <span className="font-label text-xs text-[var(--cherry)]">Merk Device:</span> Laptop Asus
              </li>
              <li>
                <span className="font-label text-xs text-[var(--cherry)]">Kota:</span> Palembang, tempat kamu pakai aplikasinya
              </li>
              <li>
                <span className="font-label text-xs text-[var(--cherry)]">Login Web/App:</span> Web
              </li>
              <li>
                <span className="font-label text-xs text-[var(--cherry)]">Email:</span> email kamu untuk sistem invite
              </li>
            </ul>
          </div>

          {/* Note Stickers */}
          <div className="sticky-note rounded-2xl p-4 -rotate-[1.2deg] space-y-2.5">
            <p className="font-hand text-lg text-[var(--cherry)]">Catatan penting:</p>
            <p className="font-body text-base text-[var(--ink-primary)] leading-snug">
              1) Privasi aman, kota hanya untuk pemantauan penggunaan akun 🙏🏻
            </p>
            <div className="border-t border-dashed border-[var(--cream-note-border)] pt-2">
              <p className="font-body text-base text-[var(--cherry)] font-bold leading-snug">
                2) Gonta-ganti device tanpa persetujuan? Garansi hangus dan akun ditarik ‼️
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
