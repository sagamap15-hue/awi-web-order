import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  ShoppingBag,
  MessageCircle,
  QrCode,
  BookOpen,
  ChevronsDownUp,
  ChevronsUpDown,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS, CategoryId, Product } from '../data/products';
import { STORE_CONFIG, buildWhatsAppUrl } from '../config/store';
import { formatFromK } from '../utils/format';
import { AppLogo } from '../components/AppLogos';
import { HighlighterText, PaperclipIcon, StarSticker, launchFlyingSticker } from '../components/BinderDecor';
import { CartItem } from '../components/CartDrawer';
import { OrderFormSection } from '../components/OrderFormSection';

interface HomePageProps {
  cartItems: CartItem[];
  onAddToCart: (item: Omit<CartItem, 'qty'>) => void;
  onRemoveCartItem: (key: string) => void;
  onOpenCart: () => void;
  onNavigateLoyca: () => void;
  onSelectOrderQuick: (productId: string, productName: string, groupName: string, duration: string, priceK: number) => void;
  selectedQuickNote?: string;
}

export const HomePage: React.FC<HomePageProps> = ({
  cartItems,
  onAddToCart,
  onRemoveCartItem,
  onOpenCart,
  onNavigateLoyca,
  onSelectOrderQuick,
  selectedQuickNote,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tabFlipKey, setTabFlipKey] = useState(0);
  const [openCards, setOpenCards] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    PRODUCTS.forEach((p) => {
      initial[p.id] = true;
    });
    return initial;
  });

  const shelfRefs = useRef<Partial<Record<CategoryId, HTMLDivElement | null>>>({});

  const CATEGORY_DESC: Record<CategoryId, string> = {
    streaming: 'Nonton film, drakor, anime & hiburan favorit',
    editing: 'Edit video, desain grafis & filter foto estetik',
    education: 'Bantu nugas, riset AI, cek grammar & download file',
    music: 'Dengerin lagu favorit tanpa iklan',
    other: 'Scan dokumen, meeting online & baca cerita',
  };

  const scrollShelf = (catId: CategoryId, direction: 'left' | 'right') => {
    const el = shelfRefs.current[catId];
    if (!el) return;
    el.scrollBy({
      left: direction === 'right' ? 350 : -350,
      behavior: 'smooth',
    });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const catOk = activeCategory === 'all' || product.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const inName = product.name.toLowerCase().includes(q);
      const inGroups = product.groups.some(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.items.some((i) => i.duration.toLowerCase().includes(q))
      );
      return inName || inGroups;
    });
  }, [activeCategory, searchQuery]);

  const allExpanded = useMemo(
    () => filteredProducts.length > 0 && filteredProducts.every((p) => openCards[p.id]),
    [filteredProducts, openCards]
  );

  const handleCategoryChange = (cat: CategoryId | 'all') => {
    setActiveCategory(cat);
    setTabFlipKey((k) => k + 1);
  };

  const toggleCard = (id: string) => {
    setOpenCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllVisible = () => {
    const nextState = !allExpanded;
    setOpenCards((prev) => {
      const copy = { ...prev };
      filteredProducts.forEach((p) => {
        copy[p.id] = nextState;
      });
      return copy;
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAdd = (
    e: React.MouseEvent<HTMLButtonElement>,
    product: Product,
    groupName: string,
    duration: string,
    priceK: number
  ) => {
    launchFlyingSticker(e.currentTarget);
    onAddToCart({
      key: `${product.id}__${groupName}__${duration}`,
      productId: product.id,
      productName: product.name,
      groupName,
      duration,
      price: Math.round(priceK * 1000),
    });
  };

  const getWashiClass = (color: Product['washiColor']) => {
    if (color === 'cream') return 'washi-cream';
    if (color === 'mint') return 'washi-mint';
    return 'washi-pink';
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* ================= HERO SECTION ================= */}
      <section className="relative pt-2 pb-4 sm:py-6">
        {/* Gently floating decorative star stickers */}
        <StarSticker
          className="hidden sm:block absolute -top-2 right-12 float-sticker"
          color="var(--pink-mid)"
        />
        <StarSticker
          className="hidden sm:block absolute bottom-4 left-4 w-5 h-5 float-sticker"
          color="#FFD166"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <p className="font-label text-xs sm:text-sm tracking-widest text-[var(--cherry)]">
              catatan resmi {STORE_CONFIG.handle} · wa {STORE_CONFIG.whatsappDisplay}
            </p>

            <div className="relative inline-block py-2 px-2">
              {/* Twinkling sparkle stars around puffy title */}
              <StarSticker
                className="twinkle-star absolute -top-2 -left-3 sm:-left-6 w-7 h-7 sm:w-8 sm:h-8"
                color="#FFE066"
              />
              <StarSticker
                className="twinkle-star absolute top-4 -right-4 sm:-right-7 w-6 h-6 sm:w-7 sm:h-7"
                color="#FF85C2"
              />
              <StarSticker
                className="twinkle-star absolute -bottom-2 right-6 w-5 h-5"
                color="#FFE066"
              />

              <h1
                className="awi-glow-title leading-[1.06] select-none"
                aria-label="Awi Price List"
              >
                <span className="block text-6xl sm:text-7xl lg:text-[5.25rem] -rotate-2">
                  {'Awi'.split('').map((ch, idx) => (
                    <span
                      key={`a-${idx}`}
                      className="hero-letter"
                      style={{
                        animationDelay: `${idx * 60}ms, ${idx * 140}ms`,
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
                <span className="block text-4xl sm:text-5xl lg:text-6xl rotate-1 -mt-1">
                  {'Price List'.split('').map((ch, idx) => (
                    <span
                      key={`p-${idx}`}
                      className="hero-letter"
                      style={{
                        animationDelay: `${(idx + 3) * 55}ms, ${(idx + 3) * 120}ms`,
                      }}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
              </h1>
            </div>

            <p className="font-body text-xl sm:text-2xl text-[var(--ink-secondary)] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Tempat jajan{' '}
              <HighlighterText variant="yellow">aplikasi premium</HighlighterText> favoritmu —
              streaming, editing, kuliah, sampai musik.{' '}
              <HighlighterText variant="pink">Harga ramah &amp; bergaransi</HighlighterText> buat
              kamu ya kak!
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('pricelist-section')}
                className="min-h-[48px] px-6 rounded-2xl bg-[var(--pink-strong)] text-white font-body text-lg font-bold flex items-center gap-2 hover:bg-[var(--cherry)] hover:-translate-y-0.5 active:scale-95 transition-all shadow-md cursor-pointer"
              >
                <BookOpen className="w-5 h-5" />
                Lihat Pricelist
              </button>

              <a
                href={buildWhatsAppUrl('Halo kak @ladybgug, mau tanya stok aplikasi premium dulu ya!')}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-5 rounded-2xl bg-[var(--mint-tab)] text-[var(--ink-primary)] border border-[var(--border-paper)] font-body text-lg font-bold flex items-center gap-2 hover:-translate-y-0.5 active:scale-95 transition-all shadow-sm"
              >
                <MessageCircle className="w-5 h-5" />
                Tanya Stok
              </a>

              <button
                type="button"
                onClick={onNavigateLoyca}
                className="min-h-[48px] px-5 rounded-2xl bg-[var(--cream-note)] text-[var(--ink-primary)] border border-[var(--cream-note-border)] font-body text-lg font-bold flex items-center gap-2 hover:-translate-y-0.5 active:scale-95 transition-all shadow-sm cursor-pointer"
              >
                <QrCode className="w-5 h-5 text-[var(--cherry)]" />
                Kartu Loyca
              </button>
            </div>
          </div>

          {/* Right Hero Polaroid Mascot Sticker */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="group relative paper-card rounded-2xl p-3.5 pb-6 max-w-[280px] sm:max-w-[300px] rotate-2 hover:rotate-0 transition-transform">
              <div
                className="washi-tape washi-pink w-28 mx-auto -mt-6 mb-2 -rotate-2"
                aria-hidden="true"
              />
              <PaperclipIcon className="absolute -top-4 left-4 text-[var(--ink-muted)] -rotate-12" />
              <div className="rounded-xl overflow-hidden bg-[var(--pink-soft)] aspect-square">
                <img
                  src={STORE_CONFIG.mascotImage}
                  alt="Mascot sticker Awi Price List @ladybgug"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="pt-3 text-center">
                <p className="font-hand text-2xl text-[var(--cherry)] leading-none">
                  {STORE_CONFIG.handle}
                </p>
                <p className="font-label text-xs text-[var(--ink-muted)] mt-1">
                  {PRODUCTS.length} aplikasi · {CATEGORIES.length} kategori
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PRICELIST SECTION ================= */}
      <section id="pricelist-section" className="scroll-mt-20 space-y-6">
        {/* Heading */}
        <div className="text-center space-y-1.5">
          <h2 className="awi-glow-title text-3xl sm:text-5xl rotate-[0.6deg] inline-block px-2">
            ✦ AWI PRICE LIST ✦
          </h2>
          <p className="font-label text-xs sm:text-sm text-[var(--ink-secondary)]">
            All prices in IDR (K = ribu rupiah)
          </p>
        </div>

        {/* Category Binder Divider Tabs + Search */}
        <div className="space-y-4">
          {/* Colored Divider Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 pt-1">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`min-h-[42px] px-4 rounded-t-xl rounded-b-md font-hand text-lg whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[var(--pink-strong)] text-white border-[var(--pink-strong)] -translate-y-0.5 shadow-sm'
                  : 'bg-[var(--paper-cream)] text-[var(--ink-secondary)] border-[var(--border-paper)] hover:-translate-y-0.5'
              }`}
            >
              Semua ({PRODUCTS.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = PRODUCTS.filter((p) => p.category === cat.id).length;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  style={{ backgroundColor: active ? 'var(--pink-strong)' : cat.tabVar }}
                  className={`min-h-[42px] px-4 rounded-t-xl rounded-b-md font-hand text-lg whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                    active
                      ? 'text-white border-[var(--pink-strong)] -translate-y-0.5 shadow-sm'
                      : 'text-[var(--ink-primary)] border-[var(--border-paper)] hover:-translate-y-0.5'
                  }`}
                >
                  {cat.shortLabel} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Bar & Expand/Collapse Toggle */}
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="relative flex-1 block">
              <Search className="w-5 h-5 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aplikasi... (misal: Netflix, Canva, ChatGPT, Spotify)"
                className="w-full min-h-[46px] pl-11 pr-4 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base focus:outline-none focus:ring-2 focus:ring-[var(--pink-mid)] shadow-xs"
              />
            </label>

            <button
              type="button"
              onClick={toggleAllVisible}
              className="min-h-[46px] px-4 rounded-xl bg-[var(--paper-blush)] border border-[var(--border-paper)] text-[var(--ink-primary)] font-body text-base flex items-center justify-center gap-2 hover:bg-[var(--pink-soft)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {allExpanded ? (
                <>
                  <ChevronsDownUp className="w-4 h-4" />
                  Tutup semua
                </>
              ) : (
                <>
                  <ChevronsUpDown className="w-4 h-4" />
                  Buka semua
                </>
              )}
            </button>
          </div>
        </div>

        {/* Categorized Horizontal Landscape Shelves */}
        <div key={tabFlipKey} className="page-flip space-y-8">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-14 paper-card rounded-2xl">
              <p className="font-hand text-2xl text-[var(--ink-secondary)]">
                Yah, aplikasi &ldquo;{searchQuery}&rdquo; belum ketemu nih kak
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 min-h-[42px] px-5 rounded-xl bg-[var(--pink-soft)] text-[var(--cherry)] font-body text-base cursor-pointer"
              >
                Tampilkan semua aplikasi
              </button>
            </div>
          ) : (
            CATEGORIES.map((cat) => {
              const catProducts = filteredProducts.filter((p) => p.category === cat.id);
              if (catProducts.length === 0) return null;

              return (
                <div key={cat.id} className="space-y-2.5">
                  {/* Category Binder Divider Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        style={{ backgroundColor: cat.tabVar }}
                        className="px-3.5 py-1.5 rounded-xl border border-[var(--border-paper)] font-title text-xl sm:text-2xl text-[var(--cherry)] shadow-xs -rotate-1 whitespace-nowrap shrink-0"
                      >
                        {cat.label}
                      </span>
                      <div className="min-w-0">
                        <p className="font-label text-[11px] text-[var(--ink-muted)]">
                          {catProducts.length} aplikasi
                        </p>
                        <p className="font-body text-sm sm:text-base text-[var(--ink-secondary)] truncate">
                          {CATEGORY_DESC[cat.id]}
                        </p>
                      </div>
                    </div>

                    {catProducts.length > 1 && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="hidden sm:inline font-label text-[11px] text-[var(--ink-muted)] mr-1">
                          Geser samping
                        </span>
                        <button
                          type="button"
                          onClick={() => scrollShelf(cat.id, 'left')}
                          aria-label={`Geser kiri ${cat.label}`}
                          className="w-9 h-9 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--cherry)] flex items-center justify-center hover:bg-[var(--pink-soft)] active:scale-95 transition-all cursor-pointer shadow-xs"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollShelf(cat.id, 'right')}
                          aria-label={`Geser kanan ${cat.label}`}
                          className="w-9 h-9 rounded-xl bg-[var(--paper-cream)] border border-[var(--border-paper)] text-[var(--cherry)] flex items-center justify-center hover:bg-[var(--pink-soft)] active:scale-95 transition-all cursor-pointer shadow-xs"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Horizontal Scrolling Row (Landscape Cards) */}
                  <div
                    ref={(el) => {
                      shelfRefs.current[cat.id] = el;
                    }}
                    className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 pt-5 px-1 scroll-smooth items-start"
                  >
                    {catProducts.map((product) => {
                      const isOpen = Boolean(openCards[product.id]);

                      return (
                        <article
                          key={product.id}
                          style={{ transform: `rotate(${product.rotation}deg)` }}
                          className="group relative paper-card rounded-2xl p-4 w-[290px] sm:w-[332px] shrink-0 snap-start hover:!rotate-0 hover:-translate-y-1 transition-all duration-200"
                        >
                          {/* Washi Tape on Card Top */}
                          <div
                            className={`washi-tape ${getWashiClass(product.washiColor)} w-20 mx-auto -mt-7 mb-2 -rotate-1`}
                            aria-hidden="true"
                          />

                          {/* Accordion Header */}
                          <button
                            type="button"
                            onClick={() => toggleCard(product.id)}
                            aria-expanded={isOpen}
                            className="w-full flex items-center gap-3 text-left cursor-pointer"
                          >
                            <AppLogo id={product.id} size={46} />

                            <div className="flex-1 min-w-0">
                              <p className="font-label text-[10px] uppercase text-[var(--ink-muted)] truncate">
                                {cat.label}
                              </p>
                              <h3 className="font-hand text-2xl text-[var(--ink-primary)] leading-tight truncate">
                                {product.name}
                              </h3>
                            </div>

                            {product.askAdmin ? (
                              <span className="font-label text-[11px] text-[var(--cherry)] whitespace-nowrap shrink-0">
                                Tanya admin
                              </span>
                            ) : (
                              <span className="w-8 h-8 rounded-full bg-[var(--pink-soft)] text-[var(--cherry)] flex items-center justify-center shrink-0">
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform duration-200 ${
                                    isOpen ? 'rotate-180' : ''
                                  }`}
                                />
                              </span>
                            )}
                          </button>

                          {product.note && (
                            <p className="mt-2 font-body text-sm text-[var(--ink-secondary)]">
                              {product.note}
                            </p>
                          )}

                          {product.askAdmin ? (
                            <div className="mt-3 pt-3 border-t border-dashed border-[var(--border-paper)] flex items-center justify-between gap-2">
                              <span className="font-body text-sm text-[var(--ink-secondary)]">
                                Chat admin dulu ya kak
                              </span>
                              <a
                                href={buildWhatsAppUrl(
                                  `Halo kak @ladybgug, mau tanya harga & stok untuk ${product.name} dong!`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[36px] px-3 rounded-xl bg-[var(--mint-tab)] text-[var(--ink-primary)] border border-[var(--border-paper)] font-label text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Tanya admin
                              </a>
                            </div>
                          ) : (
                            /* Smooth Accordion Body with internal scroll cap so shelves stay compact */
                            <div className={`accordion-body ${isOpen ? 'open' : ''}`}>
                              <div className="accordion-inner">
                                <div className="mt-3 pt-3 border-t border-dashed border-[var(--border-paper)] space-y-3.5 max-h-[290px] overflow-y-auto pr-1">
                                  {product.groups.map((grp) => (
                                    <div key={grp.name} className="space-y-1.5">
                                      <h4 className="font-label text-[11px] text-[var(--cherry)] leading-snug bg-[var(--paper-blush)] inline-block px-2 py-0.5 rounded-md border border-[var(--border-paper)]">
                                        {grp.name}
                                      </h4>

                                      <div className="flex flex-col gap-1.5">
                                        {grp.items.map((item) => {
                                          const itemKey = `${product.id}__${grp.name}__${item.duration}`;
                                          const inCartQty =
                                            cartItems.find((c) => c.key === itemKey)?.qty || 0;

                                          return (
                                            <div
                                              key={item.duration}
                                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--paper-blush)]/75 hover:bg-[var(--pink-soft)]/70 transition-colors border border-transparent hover:border-[var(--border-paper)]"
                                            >
                                              <div className="min-w-0 flex-1">
                                                <span className="font-body text-[15px] text-[var(--ink-primary)] leading-tight block">
                                                  {item.duration}
                                                </span>
                                                <span className="font-label text-xs font-bold text-[var(--cherry)]">
                                                  {formatFromK(item.priceK)}
                                                  {inCartQty > 0 && (
                                                    <span className="ml-1.5 text-[var(--ink-secondary)]">
                                                      · ({inCartQty})
                                                    </span>
                                                  )}
                                                </span>
                                              </div>

                                              <div className="flex items-center gap-1 shrink-0">
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    onSelectOrderQuick(
                                                      product.id,
                                                      product.name,
                                                      grp.name,
                                                      item.duration,
                                                      item.priceK
                                                    )
                                                  }
                                                  className="min-h-[32px] px-2 rounded-lg bg-[var(--paper-cream)] text-[var(--ink-primary)] border border-[var(--border-paper)] font-label text-[10px] hover:bg-[var(--cream-note)] transition-colors cursor-pointer whitespace-nowrap"
                                                >
                                                  Order
                                                </button>

                                                <button
                                                  type="button"
                                                  onClick={(e) =>
                                                    handleAdd(
                                                      e,
                                                      product,
                                                      grp.name,
                                                      item.duration,
                                                      item.priceK
                                                    )
                                                  }
                                                  aria-label={`Tambah ${product.name} ${grp.name} ${item.duration} ke keranjang`}
                                                  className="min-h-[32px] px-2 rounded-lg bg-[var(--pink-strong)] text-white font-label text-[10px] flex items-center gap-0.5 hover:bg-[var(--cherry)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                                                >
                                                  <Plus className="w-3.5 h-3.5" />
                                                  <ShoppingBag className="w-3 h-3 hidden sm:inline" />
                                                </button>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* ================= CHAT 2: FORM ORDER ================= */}
      <div className="pt-4 border-t-2 border-dashed border-[var(--border-paper)]">
        <OrderFormSection
          cartItems={cartItems}
          onRemoveCartItem={onRemoveCartItem}
          onOpenCart={onOpenCart}
          selectedQuickNote={selectedQuickNote}
        />
      </div>
    </div>
  );
};
