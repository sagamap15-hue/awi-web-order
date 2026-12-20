import React from 'react';
import { X, Plus, Minus, Trash2, MessageCircle, ClipboardList } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/store';
import { formatRupiah } from '../utils/format';

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  groupName: string;
  duration: string;
  price: number;
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onGoToOrderForm: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
  onGoToOrderForm,
}) => {
  if (!open) return null;

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const buildStockCheckMessage = () => {
    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.productName} (${item.groupName} - ${item.duration}) x${item.qty} = ${formatRupiah(
          item.price * item.qty
        )}`
    );
    return [
      'Halo kak, mau tanya stok dulu ya',
      '',
      ...lines,
      '',
      `Estimasi total: ${formatRupiah(total)}`,
      'Apa ready kak?',
    ].join('\n');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang belanja">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md h-full paper-lined border-l-2 border-[var(--border-paper)] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-paper)] flex items-center justify-between bg-[var(--paper-blush)]">
          <div>
            <h2 className="font-title text-2xl text-[var(--cherry)] leading-none">Keranjang Catatan</h2>
            <p className="font-body text-sm text-[var(--ink-secondary)] mt-1">
              {items.reduce((s, i) => s + i.qty, 0)} item dipilih
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center bg-[var(--pink-soft)] text-[var(--cherry)] cursor-pointer hover:scale-105 transition-transform"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="font-hand text-2xl text-[var(--ink-secondary)]">Keranjangnya masih kosong nih kak</p>
              <p className="font-body text-base text-[var(--ink-muted)] mt-2">
                Yuk pilih aplikasi favoritmu di pricelist dulu!
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="paper-card rounded-xl p-3.5 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-hand text-lg text-[var(--ink-primary)] leading-tight">
                      {item.productName}
                    </p>
                    <p className="font-body text-sm text-[var(--ink-secondary)] leading-snug">
                      {item.groupName} · {item.duration}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.key)}
                    aria-label={`Hapus ${item.productName}`}
                    className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--cherry)] hover:bg-[var(--pink-soft)] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, -1)}
                      aria-label="Kurangi jumlah"
                      className="w-9 h-9 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-label text-sm w-7 text-center">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, 1)}
                      aria-label="Tambah jumlah"
                      className="w-9 h-9 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="font-label text-sm font-bold text-[var(--cherry)]">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions — Dual Chat Flow */}
        {items.length > 0 && (
          <div className="p-5 border-t border-[var(--border-paper)] bg-[var(--paper-blush)] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="font-hand text-lg text-[var(--ink-secondary)]">Total sementara</span>
              <span className="font-label text-xl font-bold text-[var(--cherry)]">
                {formatRupiah(total)}
              </span>
            </div>

            <div className="text-xs font-body text-[var(--ink-muted)] leading-snug bg-[var(--cream-note)] border border-[var(--cream-note-border)] rounded-lg px-3 py-2">
              Alur order 2 chat: 1) Tanya stok dulu lewat WA. 2) Kalau sudah ready, lanjut isi Form Order ya kak!
            </div>

            {/* CHAT 1: Tanya Stok */}
            <a
              href={buildWhatsAppUrl(buildStockCheckMessage())}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[46px] rounded-xl bg-[#25D366] text-white font-body text-lg font-bold flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.98] transition-all shadow-sm"
            >
              <MessageCircle className="w-5 h-5" />
              Chat 1: Tanya Stok di WA
            </a>

            {/* CHAT 2: Lanjut ke Form Order */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToOrderForm();
              }}
              className="w-full min-h-[46px] rounded-xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold flex items-center justify-center gap-2 hover:bg-[var(--cherry)] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
            >
              <ClipboardList className="w-5 h-5" />
              Chat 2: Isi Form Order
            </button>

            <button
              type="button"
              onClick={onClear}
              className="w-full text-center text-sm font-body text-[var(--ink-muted)] hover:text-[var(--cherry)] py-1 cursor-pointer"
            >
              Kosongkan keranjang
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
