import React from 'react';

interface AppLogoProps {
  id: string;
  size?: number;
  className?: string;
}

/**
 * Koleksi logo vektor app premium bergaya mirip logo asli
 * (ringan, tajam di Retina & dark mode, tanpa link eksternal)
 */
export const AppLogo: React.FC<AppLogoProps> = ({ id, size = 48, className = '' }) => {
  const s = { width: size, height: size };

  switch (id) {
    case 'netflix':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Netflix">
          <rect width="64" height="64" rx="14" fill="#0B0B0B" />
          <path d="M18 11h9v42h-9z" fill="#B20710" />
          <path d="M37 11h9v42h-9z" fill="#B20710" />
          <path d="M18 11h9l19 42h-9z" fill="#E50914" />
        </svg>
      );

    case 'vidio':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Vidio Platinum">
          <defs>
            <linearGradient id="vidioGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FD0E4F" />
              <stop offset="100%" stopColor="#D6043A" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#vidioGrad)" />
          <path
            d="M17 19c4-1 8 1 10 5l6 15 6-14c2-4 7-7 10-4 2 2 1 6-1 9L37 47c-2 3-7 3-9 0L16 26c-2-3-2-6 1-7z"
            fill="#FFFFFF"
          />
          <circle cx="42" cy="20" r="3" fill="#FFD166" />
        </svg>
      );

    case 'hbomax':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo HBO Max">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <text x="32" y="29" textAnchor="middle" fill="#111111" fontSize="19" fontWeight="900" fontFamily="Arial Black, sans-serif">
            HBO
          </text>
          <text x="32" y="47" textAnchor="middle" fill="#111111" fontSize="17" fontWeight="700" fontFamily="Arial, sans-serif">
            max
          </text>
        </svg>
      );

    case 'viu':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Viu">
          <rect width="64" height="64" rx="14" fill="#FFC907" />
          <circle cx="17.5" cy="33" r="9.2" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <path d="M15.2 28.8l5.6 4.2-5.6 4.2" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M29.5 26.5l4.2 12.5 4.2-12.5" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="42" y1="27" x2="42" y2="39" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="42" cy="22" r="2" fill="#FFFFFF" />
          <path d="M47 26.5v7.5c0 3 1.7 5 4.5 5s4.5-2 4.5-5v-7.5" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'wetv':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo WeTV">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path d="M18 17c0-3.2 3.5-5.2 6.3-3.5l24 14.5c2.7 1.6 2.7 5.6 0 7.2l-24 14.5c-2.8 1.7-6.3-.3-6.3-3.5V17z" fill="#3B82F6" opacity="0.92" />
          <path d="M18 17c0-3.2 3.5-5.2 6.3-3.5l14.2 8.6L18 35V17z" fill="#4ADE80" opacity="0.92" />
          <path d="M18 31l20.5-8.9 9.8 5.9c2.7 1.6 2.7 5.6 0 7.2L30 46.2 18 38.5V31z" fill="#FB923C" opacity="0.9" />
          <path d="M23 26l14 6.5-14 6.5V26z" fill="#FFFFFF" />
        </svg>
      );

    case 'visionplus':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Vision+">
          <rect width="64" height="64" rx="14" fill="#1A1A1A" />
          <path d="M12 20h7.5l8 22.5 8-22.5H43l-12 27h-7L12 20z" fill="#2DD4BF" />
          <rect x="44.5" y="18" width="4.5" height="16" rx="1.5" fill="#14B8A6" />
          <rect x="38.75" y="23.75" width="16" height="4.5" rx="1.5" fill="#14B8A6" />
        </svg>
      );

    case 'gagaoolala':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo GagaOOLala">
          <defs>
            <linearGradient id="gagaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="50%" stopColor="#4338CA" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="gagaRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="35%" stopColor="#FACC15" />
              <stop offset="70%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#gagaBg)" />
          <circle cx="24" cy="30" r="10.5" fill="none" stroke="url(#gagaRing)" strokeWidth="3.5" />
          <circle cx="40" cy="30" r="10.5" fill="none" stroke="url(#gagaRing)" strokeWidth="3.5" />
          <circle cx="24" cy="27.5" r="3" fill="#FFFFFF" />
          <circle cx="40" cy="27.5" r="3" fill="#FFFFFF" />
          <path d="M19.5 36c1.2-2.6 3-3.6 4.5-3.6s3.3 1 4.5 3.6M35.5 36c1.2-2.6 3-3.6 4.5-3.6s3.3 1 4.5 3.6" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="45" cy="45" r="8" fill="#FFFFFF" />
          <path d="M43 41.2l5.8 3.8-5.8 3.8V41.2z" fill="#10B981" />
        </svg>
      );

    case 'youku':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Youku">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path d="M19 16l20 12.5L19 41V16z" fill="#00A8FF" opacity="0.92" />
          <path d="M19 29l20-12.5L47 22 25 36 19 29z" fill="#FF3D7F" opacity="0.88" />
          <text x="32" y="54" textAnchor="middle" fill="#FF3D7F" fontSize="11.5" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="0.5">
            YOU<tspan fill="#008CFF">KU</tspan>
          </text>
        </svg>
      );

    case 'rcti':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo RCTI+">
          <defs>
            <linearGradient id="rctiArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="55%" stopColor="#7C2D12" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <text x="32" y="34" textAnchor="middle" fill="#1E40AF" fontSize="17" fontWeight="900" fontFamily="Arial Black, sans-serif" letterSpacing="0.5">
            RCTI
          </text>
          <path d="M12 40c10-6 28-6 40 2" stroke="#EF4444" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M12 45c11-7 28-7 40 1" stroke="url(#rctiArc)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <text x="51" y="26" textAnchor="middle" fill="#DC2626" fontSize="10" fontWeight="900" fontFamily="Arial, sans-serif">+</text>
        </svg>
      );

    case 'youtube':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo YouTube">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <rect x="9" y="16" width="46" height="32" rx="10" fill="#FF0000" />
          <path d="M27 24.5l14 7.5-14 7.5V24.5z" fill="#FFFFFF" />
        </svg>
      );

    case 'bilibili':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Bstation Bilibili">
          <rect width="64" height="64" rx="14" fill="#23ADE5" />
          <path d="M21 15l7 7M43 15l-7 7" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="13" y="21" width="38" height="27" rx="8" fill="#FFFFFF" />
          <rect x="17.5" y="25.5" width="29" height="18" rx="5" fill="#23ADE5" />
          <path d="M24 31v4M40 31v4" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M28 38c1.5 2 6.5 2 8 0" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'mangotv':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Mango TV">
          <defs>
            <linearGradient id="mangoGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF7A00" />
              <stop offset="100%" stopColor="#FF4800" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#mangoGrad)" />
          <path d="M16 44V20h7l9 14 9-14h7v24h-7V31l-9 12-9-12v13h-7z" fill="#FFFFFF" />
          <circle cx="48" cy="17" r="4" fill="#FFE066" />
        </svg>
      );

    case 'viki':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Viki">
          <rect width="64" height="64" rx="14" fill="#1C94E8" />
          <text x="32" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="900" fontFamily="Arial, sans-serif">
            VIKI
          </text>
          <text x="32" y="47" textAnchor="middle" fill="#E0F2FE" fontSize="9.5" fontWeight="600" fontFamily="Arial, sans-serif">
            Rakuten
          </text>
        </svg>
      );

    case 'melolo':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Melolo">
          <rect width="64" height="64" rx="14" fill="#141414" />
          <text x="32" y="29" textAnchor="middle" fill="#FDE047" fontSize="14" fontWeight="900" fontFamily="Arial Black, sans-serif">
            ME
          </text>
          <text x="32" y="46" textAnchor="middle" fill="#FACC15" fontSize="14" fontWeight="900" fontFamily="Arial Black, sans-serif">
            LoLo
          </text>
        </svg>
      );

    case 'amazonprime':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Amazon Prime">
          <defs>
            <linearGradient id="primeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00A8E1" />
              <stop offset="100%" stopColor="#0066C0" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#primeGrad)" />
          <text x="32" y="27" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="800" fontFamily="Arial, sans-serif">
            prime
          </text>
          <text x="32" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Arial, sans-serif">
            video
          </text>
          <path d="M18 45c8 6 20 6 28 0" stroke="#FFFFFF" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M43 43l4 1.5-2.5 3.5" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'loklok':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Loklok">
          <defs>
            <linearGradient id="lokGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#lokGrad)" />
          <path d="M22 18v24h20v-7H29V18h-7z" fill="#FFFFFF" />
          <rect x="33" y="18" width="11" height="11" rx="3" fill="#FDE68A" />
        </svg>
      );

    case 'crunchyroll':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Crunchyroll">
          <rect width="64" height="64" rx="14" fill="#F47521" />
          <circle cx="31" cy="32" r="20" fill="#FFFFFF" />
          <circle cx="34.5" cy="32.5" r="14.5" fill="#F47521" />
          <circle cx="39.5" cy="31" r="9.5" fill="#FFFFFF" />
          <circle cx="43.5" cy="28" r="3" fill="#F47521" />
        </svg>
      );

    case 'moviebox':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Movie Box">
          <defs>
            <linearGradient id="mbPlayGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id="mbArrowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#4ADE80" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path
            d="M14 14c0-3 3.5-5 6.5-3.3l31 18c2.8 1.6 2.8 5.6 0 7.2l-31 18C17.5 55.6 14 53.7 14 50.6V14z"
            fill="url(#mbPlayGrad)"
          />
          <rect x="17.5" y="18" width="4" height="5" rx="1" fill="#0B1220" />
          <rect x="17.5" y="26.5" width="4" height="5" rx="1" fill="#0B1220" />
          <rect x="17.5" y="35" width="4" height="5" rx="1" fill="#0B1220" />
          <rect x="17.5" y="43.5" width="4" height="5" rx="1" fill="#0B1220" />
          <path
            d="M27 12h11v20h7L32.5 48 20 32h7V12z"
            fill="url(#mbArrowGrad)"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'capcut':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo CapCut">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path d="M13 20l38 20v6l-38-20z" fill="#111111" />
          <path d="M13 46l38-20v-6l-38 20z" fill="#111111" />
          <path d="M13 20h10v6H13zM13 40h10v6H13zM41 20h10v6H41zM41 40h10v6H41z" fill="#111111" />
        </svg>
      );

    case 'canva':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Canva">
          <defs>
            <linearGradient id="canvaGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="55%" stopColor="#4F7CFF" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#canvaGrad)" />
          <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontStyle="italic" fontWeight="700" fontFamily="Georgia, serif">
            Canva
          </text>
        </svg>
      );

    case 'meitu':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Meitu">
          <rect width="64" height="64" rx="14" fill="#E11D48" />
          <circle cx="32" cy="32" r="22" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <path
            d="M19 37v-6c0-2.8 2.2-4.6 4.8-3.6 1.5.6 2.5 1.7 3.7 1.7 1.5 0 2.6-1.9 4.7-1.9 1.7 0 3 .8 3.9 2.1l3.6-4.2 3.8 1.2-2.6 4.8h2.5v3.2h-4.4l-2.3 3.7-2.8-1 1.6-2.7c-1.1 0-2-.5-2.7-1.4-.6-.8-1.4-1.2-2.2-1.2-1.4 0-2.4 1.6-4.3 1.6-1.2 0-2.3-.5-3-1.2V37h-4.3z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'alightmotion':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Alight Motion">
          <defs>
            <linearGradient id="amWave" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#00F5A0" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="#111827" />
          <path d="M16 34a16 16 0 0128-10" fill="none" stroke="url(#amWave)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M22 36a13 13 0 0122-9" fill="none" stroke="url(#amWave)" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
          <path d="M28 40a12 12 0 0017-12" fill="none" stroke="url(#amWave)" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M24 44a16 16 0 0023-11" fill="none" stroke="url(#amWave)" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
          <path d="M18 47a20 20 0 0028-10" fill="none" stroke="url(#amWave)" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'wink':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Wink">
          <rect width="64" height="64" rx="14" fill="#0A0A0A" />
          <line x1="19" y1="26" x2="19" y2="33" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" />
          <line x1="30" y1="28.5" x2="39" y2="25.5" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M20 40c5 8 18 8 24-4" fill="none" stroke="#FFFFFF" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M47 13l1.8 5.2 5.2 1.8-5.2 1.8L47 27l-1.8-5.2L40 20l5.2-1.8L47 13z" fill="#FFFFFF" />
        </svg>
      );

    case 'dazzcam':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Dazzcam iOS">
          <clipPath id="dazzClip">
            <circle cx="32" cy="32" r="22" />
          </clipPath>
          <rect width="64" height="64" rx="14" fill="#111111" />
          <g clipPath="url(#dazzClip)">
            <circle cx="32" cy="32" r="22" fill="#1A1A1A" />
            <path d="M8 22c8-10 18-10 24-2" stroke="#FACC15" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M6 34c10-12 22-14 34-8" stroke="#22C55E" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M10 46c12-10 24-18 42-22" stroke="#FFFFFF" strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M18 54c12-10 24-18 38-18" stroke="#2563EB" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M28 56c10-8 20-12 28-8" stroke="#EF4444" strokeWidth="5.5" fill="none" strokeLinecap="round" />
            <path d="M10 28c6-4 14-6 20-4" stroke="#831843" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M8 40c6-4 12-6 18-4" stroke="#0D9488" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'lightroom':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Lightroom">
          <rect width="64" height="64" rx="14" fill="#001E36" />
          <text x="32" y="42" textAnchor="middle" fill="#31A8FF" fontSize="29" fontWeight="800" fontFamily="Arial, sans-serif">
            Lr
          </text>
        </svg>
      );

    case 'picsart':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Picsart">
          <defs>
            <linearGradient id="picsGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00D2FF" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#EC008C" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#picsGrad)" />
          <circle cx="33" cy="28" r="13" fill="none" stroke="#FFFFFF" strokeWidth="6.5" />
          <line x1="20" y1="28" x2="20" y2="51" stroke="#FFFFFF" strokeWidth="6.5" strokeLinecap="round" />
        </svg>
      );

    case 'remini':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Remini">
          <rect width="64" height="64" rx="14" fill="#7A161F" />
          <path d="M18 22v-5h7M31 17h12v6M18 42v5h8M31 47h14v-6" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 21l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1 1-2.4z" fill="#FFFFFF" />
          <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="800" fontFamily="Arial, sans-serif">
            Remini
          </text>
        </svg>
      );

    case 'chatgpt':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo ChatGPT">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <g transform="translate(32 32)" fill="none" stroke="#111111" strokeWidth="2.6" strokeLinejoin="round">
            <rect x="-7" y="-15" width="14" height="22" rx="7" transform="rotate(0)" />
            <rect x="-7" y="-15" width="14" height="22" rx="7" transform="rotate(60)" />
            <rect x="-7" y="-15" width="14" height="22" rx="7" transform="rotate(120)" />
            <rect x="-7" y="-15" width="14" height="22" rx="7" transform="rotate(180)" />
            <rect x="-7" y="-15" width="14" height="22" rx="7" transform="rotate(240)" />
            <rect x="-7" y="-15" width="14" height="22" rx="7" transform="rotate(300)" />
          </g>
        </svg>
      );

    case 'quillbot':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo QuillBot">
          <rect width="64" height="64" rx="14" fill="#499557" />
          <circle cx="31" cy="31" r="14" fill="none" stroke="#FFFFFF" strokeWidth="5.5" />
          <path d="M36 37l10 10" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );

    case 'grammarly':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Grammarly">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path d="M32 12a20 20 0 0120 20c0 11-9 20-20 20H12V32a20 20 0 0120-20z" fill="#018374" />
          <path
            d="M41 25a11 11 0 10-1 14v-6h-9"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'gemini':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Gemini">
          <defs>
            <linearGradient id="gemGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EA4335" />
              <stop offset="32%" stopColor="#FBBC05" />
              <stop offset="65%" stopColor="#34A853" />
              <stop offset="100%" stopColor="#4285F4" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path
            d="M32 10c1.5 11.5 10.5 20.5 22 22-11.5 1.5-20.5 10.5-22 22-1.5-11.5-10.5-20.5-22-22 11.5-1.5 20.5-10.5 22-22z"
            fill="url(#gemGrad)"
          />
        </svg>
      );

    case 'scribd':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Scribd">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path
            d="M42 22a11 11 0 10-12 10.8"
            fill="none"
            stroke="#1A7B88"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="29" cy="24" r="3.6" fill="#1A7B88" />
          <path
            d="M22 42a11 11 0 1012-10.8"
            fill="none"
            stroke="#1A7B88"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="35" cy="40" r="3.6" fill="#1A7B88" />
        </svg>
      );

    case 'ms365':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo MS365 Microsoft">
          <rect width="64" height="64" rx="14" fill="#F8FAFC" stroke="#E5E7EB" strokeWidth="1.5" />
          <rect x="13" y="13" width="17.5" height="17.5" rx="2" fill="#F25022" />
          <rect x="33.5" y="13" width="17.5" height="17.5" rx="2" fill="#7FBA00" />
          <rect x="13" y="33.5" width="17.5" height="17.5" rx="2" fill="#00A4EF" />
          <rect x="33.5" y="33.5" width="17.5" height="17.5" rx="2" fill="#FFB900" />
        </svg>
      );

    case 'duolingo':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Duolingo">
          <rect width="64" height="64" rx="14" fill="#58CC02" />
          <path d="M16 20l9 6 14 0 9-6-2 22c-1 8-8 12-14 12s-13-4-14-12l-2-22z" fill="#78E028" />
          <ellipse cx="24" cy="31" rx="7" ry="8.5" fill="#FFFFFF" />
          <ellipse cx="40" cy="31" rx="7" ry="8.5" fill="#FFFFFF" />
          <ellipse cx="25" cy="31.5" rx="3.4" ry="4.6" fill="#1F2937" />
          <ellipse cx="39" cy="31.5" rx="3.4" ry="4.6" fill="#1F2937" />
          <path d="M27.5 38.5c2.5-2.5 6.5-2.5 9 0l-4.5 5-4.5-5z" fill="#FFB020" />
          <ellipse cx="24" cy="51" rx="4.5" ry="2.5" fill="#FF9600" />
          <ellipse cx="40" cy="51" rx="4.5" ry="2.5" fill="#FF9600" />
        </svg>
      );

    case 'deepl':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo DeepL">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <path d="M32 9l19 11v20L32 51v6l-9-11-10-6V20l19-11z" fill="#0F2B46" />
          <circle cx="38" cy="23" r="3.4" fill="#FFFFFF" />
          <circle cx="24" cy="31" r="3.4" fill="#FFFFFF" />
          <circle cx="38" cy="39" r="3.4" fill="#FFFFFF" />
          <path d="M24 31l14-8M24 31l14 8" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'apple-music':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Apple Music">
          <defs>
            <linearGradient id="amGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FA2D48" />
              <stop offset="100%" stopColor="#FB4B63" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#amGrad)" />
          <path
            d="M17.5 23.2c0-2.5 2-4.6 4.4-4.7-.1 2.2-1.8 4.4-4.4 4.7zm4.3 1.4c1.6.1 3 .9 3.8.9.7 0 2.1-1.1 3.6-.9.6 0 2.4.2 3.5 1.8-.1.1-2.1 1.2-2.1 3.7 0 2.9 2.5 3.9 2.5 3.9 0 .1-.4 1.3-1.3 2.6-.8 1.2-1.7 2.3-3 2.3-1.3 0-1.7-.8-3.2-.8s-1.9.8-3.2.8c-1.3 0-2.2-1.2-3-2.4-1.6-2.3-2.9-6.6-1.2-9.5.8-1.4 2.3-2.3 3.9-2.4z"
            fill="#FFFFFF"
            transform="translate(-4 3) scale(0.86)"
          />
          <text x="41" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="700" fontFamily="Arial, sans-serif">
            Music
          </text>
        </svg>
      );

    case 'spotify':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Spotify">
          <rect width="64" height="64" rx="14" fill="#0B0B0B" />
          <circle cx="32" cy="32" r="21" fill="#1DB954" />
          <path d="M20 26c9-3 18-2 25 2" stroke="#0B0B0B" strokeWidth="3.8" fill="none" strokeLinecap="round" />
          <path d="M22 33c7-2 15-1 21 2" stroke="#0B0B0B" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M24 39.5c5.5-1.5 11.5-1 16 1.5" stroke="#0B0B0B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'camscanner':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo CamScanner">
          <defs>
            <linearGradient id="csGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="72%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#14B8A6" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#csGrad)" />
          <text x="32" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="900" fontFamily="Arial, sans-serif">
            CS
          </text>
          <rect x="13" y="46" width="38" height="4" rx="2" fill="#2DD4BF" />
        </svg>
      );

    case 'zoom':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Zoom">
          <rect width="64" height="64" rx="14" fill="#2D8CFF" />
          <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="800" fontFamily="Arial, sans-serif">
            zoom
          </text>
        </svg>
      );

    case 'wattpad':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo Wattpad">
          <rect width="64" height="64" rx="14" fill="#FF500A" />
          <path
            d="M12 22c3-1 5 2 6 6l3 11 5-13c1-3 5-3 6 0l4 13 6-14c1-3 6-4 8-1 1 2 0 6-1 8l-9 17c-2 3-7 3-8-1l-4-11-4 11c-2 4-7 4-9 0L10 27c-1-2 0-4 2-5z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'getcontact':
      return (
        <svg viewBox="0 0 64 64" style={s} className={`rounded-xl shadow-sm shrink-0 ${className}`} aria-label="Logo GTC Get Contact">
          <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          <circle cx="29" cy="29" r="15" fill="none" stroke="#007AFF" strokeWidth="5.5" />
          <path d="M40 40l10 10" stroke="#007AFF" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M23.5 24c1.2-1.2 2.8-1 3.7.4l1.2 1.8c.6.9.4 2-.3 2.7l-.6.6c.7 1.3 1.7 2.3 3 3l.6-.6c.7-.7 1.8-.9 2.7-.3l1.8 1.2c1.4.9 1.6 2.5.4 3.7l-.9.9c-1.5 1.5-4.3 1-7.4-2.1-3.1-3.1-3.6-5.9-2.1-7.4l-.1-.1z"
            fill="#007AFF"
          />
        </svg>
      );

    default:
      return (
        <div
          style={s}
          className={`rounded-xl bg-[var(--pink-soft)] text-[var(--cherry)] flex items-center justify-center font-title text-xl shrink-0 ${className}`}
        >
          {id.slice(0, 2).toUpperCase()}
        </div>
      );
  }
};
