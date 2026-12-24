import React from 'react';
import {
  ShoppingBag,
  Sun,
  Moon,
  MessageCircle,
  BookOpen,
  Heart,
  QrCode,
  ClipboardList,
  Camera,
  ShieldCheck,
} from 'lucide-react';
import { STORE_CONFIG, buildWhatsAppUrl } from '../config/store';
import { ProofItem } from '../lib/dataService';
import { BinderRingsDesktop, BinderRingsMobile } from './BinderDecor';

export type RoutePath = '/' | '/order' | '/proof' | '/testi' | '/loyca' | '/admin';

interface LayoutProps {
  route: RoutePath;
  navigate: (to: RoutePath) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
  proofPreviews?: ProofItem[];
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  route,
  navigate,
  isDark,
  onToggleTheme,
  cartCount,
  onOpenCart,
  proofPreviews = [],
  children,
}) => {
  const navItems: { path: RoutePath; label: string; icon: React.ReactNode }[] = [
    { path: '/', label: 'Pricelist', icon: <BookOpen className="w-5 h-5" /> },
    { path: '/order', label: 'Order', icon: <ClipboardList className="w-5 h-5" /> },
    { path: '/proof', label: 'Proof', icon: <Camera className="w-5 h-5" /> },
    { path: '/testi', label: 'Testi', icon: <Heart className="w-5 h-5" /> },
    { path: '/loyca', label: 'Loyca', icon: <QrCode className="w-5 h-5" /> },
  ];

  const handleLink = (e: React.MouseEvent, path: RoutePath) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="sticky top-0 z-40 h-14 px-4 lg:px-8 flex items-center justify-between gap-4 bg-[var(--paper-cream)]/92 backdrop-blur-md border-b border-[var(--border-paper)]">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#/"
          onClick={(e) => handleLink(e, '/')}
          className="awi-glow-mini text-xl sm:text-2xl whitespace-nowrap shrink-0 -rotate-2 hover:rotate-0 hover:scale-105 transition-transform inline-flex items-center gap-1"
        >
          <span>Awi Price List</span>
          <span className="twinkle-star text-[#FFD166] text-base leading-none" aria-hidden="true">
            ✦
          </span>
        </a>

        {/* Zone 2: Desktop single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-lg font-body">
          {navItems.map((item) => {
            const active = route === item.path;
            return (
              <a
                key={item.path}
                href={`#${item.path}`}
                onClick={(e) => handleLink(e, item.path)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  active
                    ? 'text-[var(--cherry)] border-[var(--pink-strong)] font-semibold'
                    : 'text-[var(--ink-secondary)] border-transparent hover:text-[var(--cherry)]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Admin button + Theme sticker toggle + Cart button */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#/admin"
            onClick={(e) => handleLink(e, '/admin')}
            aria-label="Buka Panel Admin"
            title="Panel Admin"
            className={`min-w-[40px] min-h-[40px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 border transition-all text-sm font-label whitespace-nowrap shrink-0 ${
              route === '/admin'
                ? 'bg-[var(--cherry)] text-white border-[var(--cherry)] shadow-sm'
                : 'bg-[var(--cream-note)] text-[var(--cherry)] border-[var(--cream-note-border)] hover:scale-105 active:scale-95'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Admin</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke binder malam (mode gelap)'}
            title={isDark ? 'Mode terang' : 'Binder malam'}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center bg-[var(--pink-soft)] text-[var(--cherry)] hover:scale-105 active:scale-95 transition-transform border border-[var(--border-paper)] cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            id="cart-target-btn"
            type="button"
            onClick={onOpenCart}
            className="relative min-h-[40px] px-3.5 rounded-xl bg-[var(--pink-strong)] text-white flex items-center gap-2 text-sm font-label hover:bg-[var(--cherry)] active:scale-95 transition-all cursor-pointer shadow-sm whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Keranjang</span>
            {cartCount > 0 && (
              <span className="min-w-[20px] h-5 px-1 rounded-full bg-[var(--cream-note)] text-[var(--ink-primary)] text-[11px] flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Washi Tape Marquee Ribbon */}
      <div className="overflow-hidden border-b border-[var(--border-paper)] bg-[var(--washi-pink)] text-[var(--ink-primary)] py-1.5 select-none">
        <div className="marquee-track font-label text-xs sm:text-[13px] tracking-wider">
          {[...STORE_CONFIG.marqueeItems, ...STORE_CONFIG.marqueeItems, ...STORE_CONFIG.marqueeItems].map(
            (text, idx) => (
              <span key={idx} className="inline-flex items-center gap-4 px-4 whitespace-nowrap">
                <span>{text}</span>
                <span aria-hidden="true">✦</span>
              </span>
            )
          )}
        </div>
      </div>

      {/* Main Binder Book Shell */}
      <div className="flex-1 w-full max-w-[1260px] mx-auto px-2 sm:px-5 lg:px-8 py-4 sm:py-8">
        <div className="relative flex flex-col lg:flex-row rounded-2xl lg:rounded-3xl border-2 border-[var(--border-paper)] bg-[var(--binder-spine)] shadow-[0_18px_40px_rgba(80,24,48,0.2)] overflow-visible">
          {/* Spiral Rings */}
          <BinderRingsDesktop />
          <BinderRingsMobile />

          {/* Open Notebook Sheet */}
          <main className="flex-1 min-w-0 paper-grid rounded-b-2xl lg:rounded-b-none lg:rounded-r-3xl lg:rounded-l-md p-4 sm:p-7 lg:p-10 min-h-[70vh]">
            {children}
          </main>
        </div>
      </div>

      {/* Footer — Back Cover of Binder with Torn Paper Top Feel */}
      <footer className="mt-8 w-full max-w-[1260px] mx-auto px-2 sm:px-5 lg:px-8 pb-6 space-y-4">
        {/* Proof Card (Bukti TF & Login Berhasil) */}
        <a
          href="#/proof"
          onClick={(e) => handleLink(e, '/proof')}
          className="group relative block max-w-lg mx-auto paper-card rounded-2xl p-4 sm:p-5 -rotate-1 hover:rotate-0 hover:-translate-y-1 transition-all border-2 border-dashed border-[var(--pink-mid)] text-center"
        >
          <div className="washi-tape washi-pink w-20 mx-auto -mt-7 mb-2" aria-hidden="true" />
          <div className="flex items-center justify-center gap-2 text-[var(--cherry)]">
            <Camera className="w-5 h-5 text-[var(--cherry)] group-hover:scale-110 transition-transform" />
            <span className="font-title text-2xl leading-none">Proof TF &amp; Login</span>
          </div>
          <p className="font-body text-base text-[var(--ink-secondary)] mt-1">
            Kumpulan bukti transfer &amp; login berhasil pembeli {STORE_CONFIG.handle}
          </p>

          {proofPreviews.length > 0 && (
            <div className="grid grid-cols-4 gap-2 mt-3">
              {proofPreviews.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="aspect-square rounded-lg overflow-hidden border border-[var(--border-paper)] bg-[var(--pink-soft)]"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <span className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1 rounded-lg bg-[var(--pink-soft)] text-[var(--cherry)] font-label text-xs group-hover:bg-[var(--pink-strong)] group-hover:text-white transition-colors">
            Lihat semua proof →
          </span>
        </a>

        <div className="paper-lined torn-bottom rounded-t-2xl border border-[var(--border-paper)] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={STORE_CONFIG.mascotImage}
              alt="Maskot toko Awi Price List @ladybgug"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[var(--pink-mid)] -rotate-3 shadow-sm bg-[var(--pink-soft)]"
            />
            <div>
              <p className="font-title text-2xl text-[var(--cherry)] leading-tight">
                {STORE_CONFIG.name}
              </p>
              <p className="font-body text-base text-[var(--ink-secondary)]">
                Halaman belakang binder milik {STORE_CONFIG.handle} · Terima kasih sudah mampir ya kak!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-label">
            <a
              href={buildWhatsAppUrl('Halo kak @ladybgug, mau tanya aplikasi premium ya!')}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[var(--mint-tab)] text-[var(--ink-primary)] border border-[var(--border-paper)] hover:-translate-y-0.5 transition-transform whitespace-nowrap"
            >
              WA {STORE_CONFIG.whatsappDisplay}
            </a>
            <a
              href={STORE_CONFIG.twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[var(--sky-tab)] text-[var(--ink-primary)] border border-[var(--border-paper)] hover:-translate-y-0.5 transition-transform whitespace-nowrap"
            >
              X {STORE_CONFIG.handle}
            </a>
            <a
              href={STORE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-[var(--pink-soft)] text-[var(--ink-primary)] border border-[var(--border-paper)] hover:-translate-y-0.5 transition-transform whitespace-nowrap"
            >
              IG {STORE_CONFIG.handle}
            </a>
            <a
              href="#/proof"
              onClick={(e) => handleLink(e, '/proof')}
              className="px-4 py-2 rounded-xl bg-[var(--cream-note)] text-[var(--ink-primary)] border border-[var(--border-paper)] hover:-translate-y-0.5 transition-transform whitespace-nowrap"
            >
              Proof
            </a>
            <a
              href="#/admin"
              onClick={(e) => handleLink(e, '/admin')}
              className="px-4 py-2 rounded-xl bg-[var(--paper-cream)] text-[var(--cherry)] border border-dashed border-[var(--pink-strong)] hover:-translate-y-0.5 transition-transform whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </a>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button (compact, positioned cleanly above mobile tab bar) */}
      <a
        href={buildWhatsAppUrl('Halo kak @ladybgug, aku mau tanya pricelist aplikasi premium nih')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp @ladybgug"
        className="fixed right-4 bottom-20 md:bottom-6 z-40 w-12 h-12 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-transform border-2 border-white dark:border-[var(--paper-cream)]"
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Navigasi bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[var(--paper-cream)]/95 backdrop-blur-md border-t border-[var(--border-paper)] grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const active = route === item.path;
          return (
            <a
              key={item.path}
              href={`#${item.path}`}
              onClick={(e) => handleLink(e, item.path)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors ${
                active ? 'text-[var(--cherry)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              {item.icon}
              <span className="text-[11px] font-body leading-tight mt-0.5">{item.label}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
};
