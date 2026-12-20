import React, { useEffect, useRef, useState } from 'react';

export const HighlighterText: React.FC<{
  children: React.ReactNode;
  variant?: 'yellow' | 'pink';
  className?: string;
}> = ({ children, variant = 'yellow', className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className={`highlighter ${variant === 'pink' ? 'highlighter-pink' : ''} ${visible ? 'in-view' : ''} ${className}`}
    >
      {children}
    </span>
  );
};

export const PaperclipIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 36 68"
    fill="none"
    className={`w-6 h-11 drop-shadow-sm pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M24 18v30a8 8 0 01-16 0V14a10 10 0 0120 0v36a12 12 0 01-24 0V22"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>
);

export const StarSticker: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = 'var(--pink-mid)',
}) => (
  <svg viewBox="0 0 40 40" className={`w-6 h-6 pointer-events-none ${className}`} aria-hidden="true">
    <path
      d="M20 2l4.8 11.4L37 14.8l-9.2 8.2 2.6 12L20 28.8 9.6 35l2.6-12L3 14.8l12.2-1.4z"
      fill={color}
      stroke="var(--paper-cream)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const BinderRingsDesktop: React.FC = () => (
  <div
    className="hidden lg:flex flex-col justify-between py-12 px-2 shrink-0 w-10 select-none pointer-events-none"
    aria-hidden="true"
  >
    {Array.from({ length: 12 }).map((_, i) => (
      <div key={i} className="relative flex items-center my-4">
        <span className="w-4 h-4 rounded-full punch-hole block ml-4" />
        <span className="binder-ring absolute -left-2 w-8 h-3 rounded-full" />
      </div>
    ))}
  </div>
);

export const BinderRingsMobile: React.FC = () => (
  <div
    className="flex lg:hidden items-center justify-around px-4 py-2 select-none pointer-events-none"
    aria-hidden="true"
  >
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="relative flex flex-col items-center">
        <span className="binder-ring w-2.5 h-6 rounded-full -mb-2.5 z-10" />
        <span className="w-3.5 h-3.5 rounded-full punch-hole block" />
      </div>
    ))}
  </div>
);

/**
 * Logo stempel QR pink bergaya binder untuk kartu Loyca
 */
export const StampQrLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 56,
  className = '',
}) => (
  <svg
    viewBox="0 0 80 80"
    width={size}
    height={size}
    className={`shrink-0 ${className}`}
    aria-label="Logo Stamp QR Loyca"
  >
    <circle cx="40" cy="40" r="36" fill="var(--paper-cream)" stroke="var(--pink-strong)" strokeWidth="3.5" strokeDasharray="6 3" />
    <circle cx="40" cy="40" r="29" fill="var(--pink-soft)" stroke="var(--cherry)" strokeWidth="2" />
    {/* Mini QR corner marks */}
    <rect x="25" y="25" width="10" height="10" rx="2" fill="none" stroke="var(--cherry)" strokeWidth="2.5" />
    <rect x="28.2" y="28.2" width="3.6" height="3.6" rx="0.6" fill="var(--cherry)" />
    <rect x="45" y="25" width="10" height="10" rx="2" fill="none" stroke="var(--cherry)" strokeWidth="2.5" />
    <rect x="48.2" y="28.2" width="3.6" height="3.6" rx="0.6" fill="var(--cherry)" />
    <rect x="25" y="45" width="10" height="10" rx="2" fill="none" stroke="var(--cherry)" strokeWidth="2.5" />
    <rect x="28.2" y="48.2" width="3.6" height="3.6" rx="0.6" fill="var(--cherry)" />
    {/* Center mini pink heart */}
    <path
      d="M40 43.5c-2.5-2-5-4-5-6.6a2.8 2.8 0 015-1.7 2.8 2.8 0 015 1.7c0 2.6-2.5 4.6-5 6.6z"
      fill="var(--pink-strong)"
    />
    {/* Tiny bottom-right QR dots */}
    <rect x="46" y="46" width="4" height="4" rx="1" fill="var(--cherry)" />
    <rect x="52" y="46" width="3" height="3" rx="0.8" fill="var(--cherry)" />
    <rect x="46" y="52" width="3" height="3" rx="0.8" fill="var(--cherry)" />
    <rect x="51" y="51" width="4.5" height="4.5" rx="1" fill="var(--pink-strong)" />
  </svg>
);

export const STAMP_QR_DATA_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23fffdf7' stroke='%23d9467e' stroke-width='4'/%3E%3Ccircle cx='32' cy='32' r='22' fill='%23fbd2e2'/%3E%3Cpath d='M32 43c-6-4.8-12-9.2-12-15.4 0-4.2 3.2-7.2 7-7.2 2.2 0 4 1.1 5 2.7 1-1.6 2.8-2.7 5-2.7 3.8 0 7 3 7 7.2C44 33.8 38 38.2 32 43z' fill='%23d9467e'/%3E%3Cpath d='M32 27l1.2 2.6 2.8.3-2.1 2 .5 2.8-2.4-1.3-2.4 1.3.5-2.8-2.1-2 2.8-.3z' fill='%23fffdf7'/%3E%3C/svg%3E";

export function launchFlyingSticker(sourceEl: HTMLElement | null) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const target = document.getElementById('cart-target-btn');
  if (!sourceEl || !target) return;

  const sRect = sourceEl.getBoundingClientRect();
  const tRect = target.getBoundingClientRect();

  const sticker = document.createElement('div');
  sticker.className = 'flying-sticker';
  sticker.style.left = `${sRect.left + sRect.width / 2 - 12}px`;
  sticker.style.top = `${sRect.top + sRect.height / 2 - 12}px`;
  sticker.style.setProperty('--fly-x', `${tRect.left + tRect.width / 2 - (sRect.left + sRect.width / 2)}px`);
  sticker.style.setProperty('--fly-y', `${tRect.top + tRect.height / 2 - (sRect.top + sRect.height / 2)}px`);
  sticker.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="#f472a8" stroke="#fffdf7" stroke-width="2"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 7.1-1.01z"/></svg>`;
  document.body.appendChild(sticker);

  window.setTimeout(() => sticker.remove(), 680);
}
