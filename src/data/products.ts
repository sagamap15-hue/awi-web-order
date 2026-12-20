/**
 * DATA DAFTAR HARGA — AWI PRICE LIST (@ladybgug)
 * Semua nilai `priceK` dalam ribuan rupiah (K).
 * Contoh: 8 => Rp 8.000 | 8.5 => Rp 8.500 | 2.5 => Rp 2.500
 * Produk tanpa harga diisi `askAdmin: true` (otomatis tampil "Tanya admin").
 */

export type CategoryId =
  | 'streaming'
  | 'editing'
  | 'education'
  | 'music'
  | 'other';

export interface PriceItem {
  duration: string;
  priceK: number;
}

export interface VariantGroup {
  name: string;
  items: PriceItem[];
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  note?: string;
  askAdmin?: boolean;
  rotation: number;
  washiColor: 'pink' | 'cream' | 'mint';
  groups: VariantGroup[];
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  tabVar: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'streaming', label: 'Streaming App', shortLabel: 'Streaming', tabVar: 'var(--pink-soft)' },
  { id: 'editing', label: 'Editing App', shortLabel: 'Editing', tabVar: 'var(--peach-tab)' },
  { id: 'education', label: 'Education App', shortLabel: 'Education', tabVar: 'var(--sky-tab)' },
  { id: 'music', label: 'Music App', shortLabel: 'Music', tabVar: 'var(--mint-tab)' },
  { id: 'other', label: 'Other App', shortLabel: 'Other', tabVar: 'var(--lavender-tab)' },
];

export const PRODUCTS: Product[] = [
  // ================= KATEGORI 1: STREAMING APP =================
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'streaming',
    rotation: -1.1,
    washiColor: 'pink',
    groups: [
      {
        name: '1U',
        items: [
          { duration: '1 hari', priceK: 6 },
          { duration: '3 hari', priceK: 10 },
          { duration: '7 hari', priceK: 15 },
          { duration: '14 hari', priceK: 30 },
          { duration: '1 bulan', priceK: 40 },
          { duration: '2 bulan', priceK: 80 },
          { duration: '3 bulan', priceK: 120 },
        ],
      },
      {
        name: '2U',
        items: [
          { duration: '1 bulan', priceK: 30 },
          { duration: '2 bulan', priceK: 60 },
          { duration: '3 bulan', priceK: 90 },
        ],
      },
      {
        name: 'Anti Limit',
        items: [
          { duration: '1 hari', priceK: 10 },
          { duration: '3 hari', priceK: 15 },
          { duration: '7 hari', priceK: 25 },
          { duration: '1 bulan', priceK: 60 },
        ],
      },
      {
        name: 'Semi Private',
        items: [{ duration: '1 bulan', priceK: 50 }],
      },
      {
        name: 'Single Screen',
        items: [{ duration: '1 bulan', priceK: 65 }],
      },
      {
        name: 'Private',
        items: [{ duration: '1 bulan', priceK: 170 }],
      },
    ],
  },
  {
    id: 'vidio',
    name: 'Vidio Platinum',
    category: 'streaming',
    note: 'Plan: Platinum',
    rotation: 0.9,
    washiColor: 'cream',
    groups: [
      {
        name: 'Sharing 2U All Devices',
        items: [
          { duration: '1 hari', priceK: 10 },
          { duration: '3 hari', priceK: 15 },
          { duration: '7 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 35 },
        ],
      },
      {
        name: 'Private All Devices',
        items: [
          { duration: '1 hari', priceK: 12 },
          { duration: '3 hari', priceK: 18 },
          { duration: '7 hari', priceK: 25 },
          { duration: '1 bulan', priceK: 55 },
        ],
      },
      {
        name: 'Sharing 2U Mobile',
        items: [
          { duration: '1 hari', priceK: 7 },
          { duration: '3 hari', priceK: 12 },
          { duration: '7 hari', priceK: 18 },
          { duration: '1 bulan', priceK: 30 },
        ],
      },
      {
        name: 'Private Mobile',
        items: [
          { duration: '1 hari', priceK: 10 },
          { duration: '3 hari', priceK: 15 },
          { duration: '7 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 40 },
        ],
      },
    ],
  },
  {
    id: 'hbomax',
    name: 'HBO Max',
    category: 'streaming',
    rotation: -0.7,
    washiColor: 'mint',
    groups: [
      {
        name: 'Standar Sharing 8U',
        items: [
          { duration: '1 hari', priceK: 5 },
          { duration: '3 hari', priceK: 8 },
          { duration: '7 hari', priceK: 15 },
          { duration: '1 bulan', priceK: 25 },
        ],
      },
      {
        name: 'Ultimate Sharing 6U-8U',
        items: [
          { duration: '1 hari', priceK: 7 },
          { duration: '3 hari', priceK: 12 },
          { duration: '7 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 35 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 bulan Standar', priceK: 70 },
          { duration: '1 bulan Ultimate', priceK: 95 },
        ],
      },
    ],
  },
  {
    id: 'viu',
    name: 'Viu',
    category: 'streaming',
    rotation: 1.2,
    washiColor: 'pink',
    groups: [
      {
        name: 'Private Anti Limit',
        items: [
          { duration: '1 hari', priceK: 2 },
          { duration: '3 hari', priceK: 4 },
          { duration: '7 hari', priceK: 8 },
          { duration: '1 bulan', priceK: 10 },
          { duration: '2 bulan', priceK: 15 },
          { duration: '3 bulan', priceK: 20 },
          { duration: '6 bulan', priceK: 30 },
          { duration: '1 tahun', priceK: 40 },
        ],
      },
    ],
  },
  {
    id: 'wetv',
    name: 'WeTV',
    category: 'streaming',
    rotation: -0.9,
    washiColor: 'cream',
    groups: [
      {
        name: '6U',
        items: [
          { duration: '1 hari', priceK: 5 },
          { duration: '3 hari', priceK: 7 },
          { duration: '7 hari', priceK: 10 },
          { duration: '1 bulan', priceK: 15 },
        ],
      },
      {
        name: '3U',
        items: [{ duration: '1 bulan', priceK: 25 }],
      },
    ],
  },
  {
    id: 'crunchyroll',
    name: 'Crunchyroll',
    category: 'streaming',
    rotation: 1.1,
    washiColor: 'mint',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '7 hari', priceK: 10 },
          { duration: '14 hari', priceK: 12 },
          { duration: '1 bulan', priceK: 15 },
        ],
      },
      {
        name: 'Sharing (Anti Limit)',
        items: [
          { duration: '7 hari', priceK: 12 },
          { duration: '14 hari', priceK: 16 },
          { duration: '1 bulan', priceK: 20 },
        ],
      },
    ],
  },
  {
    id: 'visionplus',
    name: 'Vision+ paytv BEIN SPORT',
    category: 'streaming',
    rotation: -1.1,
    washiColor: 'pink',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '1 hari', priceK: 6 },
          { duration: '3 hari', priceK: 10 },
          { duration: '7 hari', priceK: 15 },
          { duration: '1 bulan', priceK: 25 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 hari', priceK: 8 },
          { duration: '3 hari', priceK: 15 },
          { duration: '7 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 40 },
        ],
      },
    ],
  },
  {
    id: 'gagaoolala',
    name: 'GagaOOLala',
    category: 'streaming',
    rotation: 0.8,
    washiColor: 'mint',
    groups: [
      {
        name: 'Sharing 5U',
        items: [{ duration: '1 bulan', priceK: 13 }],
      },
    ],
  },
  {
    id: 'bilibili',
    name: 'Bstation / Bilibili',
    category: 'streaming',
    rotation: -1.3,
    washiColor: 'cream',
    groups: [
      {
        name: 'Sharing Random User',
        items: [
          { duration: '1 hari', priceK: 5 },
          { duration: '3 hari', priceK: 8 },
          { duration: '7 hari', priceK: 11 },
          { duration: '1 bulan', priceK: 15 },
          { duration: '3 bulan', priceK: 25 },
          { duration: '6 bulan', priceK: 30 },
        ],
      },
      {
        name: '2U',
        items: [{ duration: '1 bulan', priceK: 25 }],
      },
    ],
  },
  {
    id: 'loklok',
    name: 'Loklok',
    category: 'streaming',
    rotation: -0.8,
    washiColor: 'cream',
    groups: [
      {
        name: 'Basic (No TV & No Shortdrama) Sharing 3U',
        items: [
          { duration: '3 hari', priceK: 8 },
          { duration: '1 bulan', priceK: 27 },
        ],
      },
      {
        name: 'Standard (All Device) Sharing 4U',
        items: [{ duration: '1 bulan', priceK: 30 }],
      },
    ],
  },
  {
    id: 'youku',
    name: 'Youku',
    category: 'streaming',
    rotation: 1.0,
    washiColor: 'pink',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '1 hari', priceK: 4 },
          { duration: '3 hari', priceK: 7 },
          { duration: '7 hari', priceK: 10 },
          { duration: '1 bulan', priceK: 15 },
          { duration: '3 bulan', priceK: 25 },
          { duration: '12 bulan (Garansi 6 bulan)', priceK: 30 },
        ],
      },
    ],
  },
  {
    id: 'rcti',
    name: 'RCTI+',
    category: 'streaming',
    rotation: -0.7,
    washiColor: 'mint',
    groups: [
      {
        name: 'Sport+ Sharing',
        items: [{ duration: '1 bulan', priceK: 16 }],
      },
      {
        name: 'Premium Sharing',
        items: [{ duration: '1 bulan', priceK: 15 }],
      },
    ],
  },
  {
    id: 'mangotv',
    name: 'Mango TV',
    category: 'streaming',
    note: 'TIDAK BISA TV',
    rotation: 0.8,
    washiColor: 'mint',
    groups: [
      {
        name: 'Paket',
        items: [
          { duration: 'VIP Sharing 1 bulan', priceK: 13 },
          { duration: 'SVIP Sharing 1 bulan', priceK: 17 },
        ],
      },
    ],
  },
  {
    id: 'moviebox',
    name: 'Movie Box',
    category: 'streaming',
    rotation: -1.0,
    washiColor: 'pink',
    groups: [
      {
        name: 'Basic Sharing (Andro Only)',
        items: [
          { duration: '1 bulan', priceK: 10 },
          { duration: '3 bulan', priceK: 20 },
          { duration: '6 bulan', priceK: 35 },
        ],
      },
      {
        name: 'Pro Sharing (Andro Only)',
        items: [{ duration: '1 bulan', priceK: 13 }],
      },
    ],
  },
  {
    id: 'melolo',
    name: 'Melolo',
    category: 'streaming',
    rotation: -1.0,
    washiColor: 'mint',
    groups: [
      {
        name: 'Paket',
        items: [{ duration: 'Sharing 1 bulan', priceK: 15 }],
      },
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'streaming',
    rotation: 0.9,
    washiColor: 'pink',
    groups: [
      {
        name: 'Famplan',
        items: [
          { duration: '1 bulan', priceK: 12 },
          { duration: '2 bulan', priceK: 20 },
        ],
      },
      {
        name: 'Indplan',
        items: [
          { duration: '1 bulan', priceK: 20 },
          { duration: '3 bulan (Renew)', priceK: 45 },
          { duration: '3 bulan (No Renew)', priceK: 60 },
        ],
      },
    ],
  },
  {
    id: 'viki',
    name: 'Viki',
    category: 'streaming',
    rotation: 1.0,
    washiColor: 'cream',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '1 bulan Plus', priceK: 20 },
          { duration: '1 bulan Standard', priceK: 18 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '7 hari', priceK: 18 },
          { duration: '1 bulan Plus', priceK: 40 },
          { duration: '1 bulan Standard', priceK: 30 },
        ],
      },
    ],
  },
  {
    id: 'amazonprime',
    name: 'Amazon Prime',
    category: 'streaming',
    rotation: 0.7,
    washiColor: 'pink',
    groups: [
      {
        name: 'Sharing 4U-5U',
        items: [
          { duration: '1 hari', priceK: 4 },
          { duration: '3 hari', priceK: 8 },
          { duration: '7 hari', priceK: 12 },
          { duration: '1 bulan', priceK: 15 },
          { duration: '3 bulan', priceK: 25 },
        ],
      },
      {
        name: '2U',
        items: [{ duration: '1 bulan', priceK: 20 }],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 bulan', priceK: 30 },
          { duration: '3 bulan', priceK: 45 },
        ],
      },
    ],
  },

  // ================= KATEGORI 2: EDITING APP =================
  {
    id: 'capcut',
    name: 'CapCut',
    category: 'editing',
    rotation: -0.9,
    washiColor: 'cream',
    groups: [
      {
        name: 'Pro Sharing (2U - 3U)',
        items: [
          { duration: '1 hari', priceK: 4.5 },
          { duration: '3 hari', priceK: 6 },
          { duration: '7 hari', priceK: 8.5 },
          { duration: '1 bulan', priceK: 30 },
          { duration: '2 bulan (Renewal)', priceK: 60 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 hari', priceK: 6 },
          { duration: '3 hari', priceK: 8.5 },
          { duration: '7 hari', priceK: 15.5 },
          { duration: '1 bulan', priceK: 60 },
          { duration: '2 bulan (Renewal)', priceK: 115 },
        ],
      },
      {
        name: 'Standar Private',
        items: [{ duration: '1 bulan', priceK: 35 }],
      },
    ],
  },
  {
    id: 'canva',
    name: 'Canva',
    category: 'editing',
    note: 'Sistem invite pakai email ya kak! Designer +500p',
    rotation: 1.1,
    washiColor: 'pink',
    groups: [
      {
        name: 'Member',
        items: [
          { duration: '1 hari', priceK: 2 },
          { duration: '3 hari', priceK: 4 },
          { duration: '7 hari', priceK: 8 },
          { duration: '1 bulan', priceK: 10 },
          { duration: '2 bulan (Renewal)', priceK: 14 },
          { duration: '3 bulan (Renewal)', priceK: 17 },
          { duration: '4 bulan (Renewal)', priceK: 20 },
          { duration: '5 bulan (Renewal)', priceK: 24 },
          { duration: '6 bulan (Renewal)', priceK: 27 },
          { duration: '1 tahun (Renewal)', priceK: 37 },
        ],
      },
      {
        name: 'Owner (Bisa invite 50 - 100 orang)',
        items: [{ duration: '1 bulan', priceK: 40 }],
      },
      {
        name: 'EDU No Renew',
        items: [
          { duration: '1 bulan', priceK: 12 },
          { duration: '2 bulan', priceK: 16 },
          { duration: '3 bulan', priceK: 19 },
          { duration: '4 bulan', priceK: 22 },
          { duration: '5 bulan', priceK: 26 },
          { duration: '6 bulan', priceK: 29 },
          { duration: '1 tahun', priceK: 40 },
        ],
      },
    ],
  },
  {
    id: 'meitu',
    name: 'Meitu',
    category: 'editing',
    note: 'Semua private, IOS wajib yang belum ke detect/pertama kali download. Tidak menerima refund.',
    rotation: -1.2,
    washiColor: 'mint',
    groups: [
      {
        name: 'VIP Biasa All Device',
        items: [
          { duration: '7 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 40 },
        ],
      },
      {
        name: 'VIP+ Android',
        items: [{ duration: '7 hari', priceK: 22 }],
      },
      {
        name: 'VIP+ All Device',
        items: [
          { duration: '3 hari', priceK: 15 },
          { duration: '7 hari', priceK: 25 },
          { duration: '14 hari', priceK: 30 },
          { duration: '1 bulan', priceK: 55 },
        ],
      },
    ],
  },
  {
    id: 'alightmotion',
    name: 'Alight Motion (AM)',
    category: 'editing',
    rotation: 0.9,
    washiColor: 'cream',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '1 bulan', priceK: 10 },
          { duration: '1 tahun', priceK: 25 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 bulan', priceK: 25 },
          { duration: '1 tahun', priceK: 40 },
        ],
      },
    ],
  },
  {
    id: 'wink',
    name: 'Wink',
    category: 'editing',
    note: 'Device IOS +3k dan tanya dulu ya',
    rotation: -0.8,
    washiColor: 'pink',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '7 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 38 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '7 hari', priceK: 25 },
          { duration: '14 hari', priceK: 40 },
          { duration: '1 bulan', priceK: 60 },
        ],
      },
    ],
  },
  {
    id: 'dazzcam',
    name: 'Dazzcam iOS',
    category: 'editing',
    note: 'iOS only',
    rotation: 1.0,
    washiColor: 'mint',
    groups: [
      {
        name: 'iOS Only',
        items: [
          { duration: '1 bulan', priceK: 10 },
          { duration: '3 bulan', priceK: 15 },
          { duration: '5 bulan', priceK: 18 },
          { duration: '6 bulan', priceK: 20 },
          { duration: '1 tahun (Garansi 6 bulan)', priceK: 30 },
          { duration: '1 tahun (Garansi 12 bulan)', priceK: 45 },
        ],
      },
      {
        name: 'Life Time',
        items: [
          { duration: 'Garansi 6 bulan', priceK: 30 },
          { duration: 'Garansi 1 tahun', priceK: 45 },
        ],
      },
    ],
  },
  {
    id: 'lightroom',
    name: 'Lightroom',
    category: 'editing',
    rotation: -0.7,
    washiColor: 'cream',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '1 bulan', priceK: 12 },
          { duration: '3 bulan', priceK: 15 },
          { duration: '6 bulan', priceK: 20 },
          { duration: '1 tahun (Garansi 12 bulan)', priceK: 40 },
        ],
      },
    ],
  },
  {
    id: 'picsart',
    name: 'Picsart',
    category: 'editing',
    rotation: 1.1,
    washiColor: 'pink',
    groups: [
      {
        name: 'Plus (Private)',
        items: [{ duration: '1 bulan', priceK: 35 }],
      },
      {
        name: 'Pro (Sharing)',
        items: [
          { duration: '1 hari', priceK: 2 },
          { duration: '2 hari', priceK: 3 },
          { duration: '3 hari', priceK: 4 },
          { duration: '4 hari', priceK: 5 },
          { duration: '5 hari', priceK: 6 },
          { duration: '6 hari', priceK: 7 },
          { duration: '7 hari', priceK: 8 },
          { duration: '14 hari', priceK: 10 },
          { duration: '1 bulan', priceK: 15 },
          { duration: '2 bulan', priceK: 20 },
          { duration: '3 bulan', priceK: 25 },
          { duration: '4 bulan', priceK: 30 },
          { duration: '5 bulan', priceK: 35 },
          { duration: '6 bulan', priceK: 40 },
        ],
      },
      {
        name: 'Pro (Private)',
        items: [{ duration: '1 bulan', priceK: 40 }],
      },
    ],
  },
  {
    id: 'remini',
    name: 'Remini',
    category: 'editing',
    rotation: -0.9,
    washiColor: 'mint',
    groups: [
      {
        name: 'App Android — Sharing',
        items: [
          { duration: '1 hari', priceK: 3 },
          { duration: '2 hari', priceK: 4 },
          { duration: '3 hari', priceK: 5 },
          { duration: '4 hari', priceK: 6 },
          { duration: '5 hari', priceK: 7 },
          { duration: '6 hari', priceK: 8 },
          { duration: '7 hari', priceK: 10 },
          { duration: '14 hari', priceK: 13 },
          { duration: '1 bulan', priceK: 20 },
          { duration: '2 bulan', priceK: 25 },
          { duration: '3 bulan', priceK: 28 },
          { duration: '6 bulan', priceK: 35 },
          { duration: '1 tahun (Nogar)', priceK: 30 },
          { duration: '1 tahun (Garansi 6 bulan)', priceK: 35 },
          { duration: '1 tahun (Garansi 12 bulan)', priceK: 40 },
        ],
      },
      {
        name: 'App Android — Private',
        items: [
          { duration: '1 hari', priceK: 4 },
          { duration: '3 hari', priceK: 6 },
          { duration: '5 hari', priceK: 9 },
          { duration: '7 hari', priceK: 14 },
          { duration: '14 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 35 },
        ],
      },
      {
        name: 'Web All-Device — Sharing',
        items: [
          { duration: '1 hari', priceK: 3 },
          { duration: '2 hari', priceK: 4 },
          { duration: '3 hari', priceK: 5 },
          { duration: '4 hari', priceK: 6 },
          { duration: '5 hari', priceK: 7 },
          { duration: '6 hari', priceK: 8 },
          { duration: '7 hari', priceK: 10 },
          { duration: '14 hari', priceK: 12 },
          { duration: '1 bulan', priceK: 20 },
          { duration: '2 bulan', priceK: 25 },
          { duration: '3 bulan', priceK: 30 },
          { duration: '6 bulan', priceK: 35 },
          { duration: '1 tahun', priceK: 60 },
        ],
      },
      {
        name: 'Web All-Device — Private',
        items: [
          { duration: '1 hari', priceK: 4 },
          { duration: '3 hari', priceK: 6 },
          { duration: '5 hari', priceK: 9 },
          { duration: '7 hari', priceK: 14 },
          { duration: '14 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 35 },
        ],
      },
    ],
  },

  // ================= KATEGORI 3: EDUCATION APP =================
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    category: 'education',
    rotation: -1.0,
    washiColor: 'mint',
    groups: [
      {
        name: 'GO Sharing',
        items: [
          { duration: '1 hari', priceK: 6 },
          { duration: '3 hari', priceK: 10 },
          { duration: '7 hari', priceK: 15 },
          { duration: '1 bulan', priceK: 35 },
          { duration: '3 bulan', priceK: 80 },
        ],
      },
      {
        name: 'Private',
        items: [{ duration: '1 bulan', priceK: 65 }],
      },
    ],
  },
  {
    id: 'quillbot',
    name: 'QuillBot',
    category: 'education',
    rotation: 0.9,
    washiColor: 'pink',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '1 hari', priceK: 6.5 },
          { duration: '3 hari', priceK: 8.5 },
          { duration: '1 minggu', priceK: 10 },
          { duration: '2 minggu', priceK: 15 },
          { duration: '1 bulan', priceK: 20 },
          { duration: '2 bulan', priceK: 35 },
          { duration: '3 bulan', priceK: 45 },
          { duration: '6 bulan', priceK: 80 },
        ],
      },
      {
        name: 'Private',
        items: [{ duration: '1 bulan', priceK: 50 }],
      },
    ],
  },
  {
    id: 'grammarly',
    name: 'Grammarly',
    category: 'education',
    rotation: -0.7,
    washiColor: 'cream',
    groups: [
      {
        name: 'Sharing 5U',
        items: [
          { duration: '1 hari', priceK: 6 },
          { duration: '3 hari', priceK: 10 },
          { duration: '7 hari', priceK: 25 },
        ],
      },
      {
        name: 'Sharing 8U',
        items: [
          { duration: '7 hari', priceK: 20 },
          { duration: '1 bulan', priceK: 25 },
          { duration: '2 bulan', priceK: 35 },
          { duration: '3 bulan', priceK: 65 },
          { duration: '1 tahun', priceK: 75 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 bulan', priceK: 55 },
          { duration: '2 bulan', priceK: 65 },
          { duration: '3 bulan', priceK: 75 },
          { duration: '6 bulan', priceK: 100 },
        ],
      },
    ],
  },
  {
    id: 'gemini',
    name: 'Gemini',
    category: 'education',
    note: 'Bonus GDrive/Google Storage 5TB. Akun wajib fresh atau tidak join Google Family selama 6 bulan.',
    rotation: 1.0,
    washiColor: 'pink',
    groups: [
      {
        name: 'Famplan / Invite',
        items: [
          { duration: '1 bulan', priceK: 25 },
          { duration: '2 bulan', priceK: 35 },
          { duration: '3 bulan', priceK: 45 },
          { duration: '6 bulan', priceK: 80 },
        ],
      },
    ],
  },
  {
    id: 'scribd',
    name: 'Scribd',
    category: 'education',
    rotation: -1.1,
    washiColor: 'mint',
    groups: [
      {
        name: 'Sharing',
        items: [
          { duration: '1 bulan', priceK: 10 },
          { duration: '2 bulan', priceK: 20 },
          { duration: '3 bulan', priceK: 28 },
          { duration: '6 bulan', priceK: 40 },
          { duration: '1 tahun', priceK: 50 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '7 hari', priceK: 10 },
          { duration: '14 hari', priceK: 12 },
          { duration: '1 bulan', priceK: 20 },
          { duration: '2 bulan', priceK: 30 },
          { duration: '3 bulan', priceK: 40 },
          { duration: '6 bulan', priceK: 50 },
          { duration: '1 tahun', priceK: 60 },
        ],
      },
      {
        name: 'Download File',
        items: [
          { duration: '1 file', priceK: 2.5 },
          { duration: '3 file', priceK: 5 },
          { duration: '5 file', priceK: 7 },
        ],
      },
    ],
  },
  {
    id: 'ms365',
    name: 'MS365 Microsoft',
    category: 'education',
    note: 'Sistem invite pakai email ya kak!',
    rotation: 0.8,
    washiColor: 'cream',
    groups: [
      {
        name: 'Famplan / Invite',
        items: [
          { duration: '1 bulan', priceK: 15 },
          { duration: '2 bulan', priceK: 25 },
          { duration: '3 bulan', priceK: 30 },
          { duration: '6 bulan', priceK: 55 },
          { duration: '1 tahun', priceK: 90 },
        ],
      },
    ],
  },
  {
    id: 'duolingo',
    name: 'Duolingo',
    category: 'education',
    rotation: -0.9,
    washiColor: 'mint',
    groups: [
      {
        name: 'Famplan / Invite',
        items: [
          { duration: '1 hari', priceK: 7 },
          { duration: '3 hari', priceK: 10 },
          { duration: '7 hari', priceK: 15 },
          { duration: '1 bulan', priceK: 20 },
          { duration: '3 bulan (Renewal)', priceK: 40 },
          { duration: '6 bulan (Renewal)', priceK: 70 },
          { duration: '1 tahun (Renewal)', priceK: 100 },
        ],
      },
      {
        name: 'Individual Plan',
        items: [
          { duration: '14 hari', priceK: 18 },
          { duration: '1 bulan', priceK: 30 },
          { duration: '3 bulan (Renewal)', priceK: 45 },
          { duration: '6 bulan (Renewal)', priceK: 60 },
        ],
      },
      {
        name: 'Head',
        items: [{ duration: '1 bulan', priceK: 45 }],
      },
    ],
  },
  {
    id: 'deepl',
    name: 'DeepL',
    category: 'education',
    note: 'Harga No garansi. Garansi untuk harian +3.5k, bulanan +5k.',
    rotation: 1.1,
    washiColor: 'pink',
    groups: [
      {
        name: 'Sharing (10 file/u)',
        items: [
          { duration: '1 hari', priceK: 7 },
          { duration: '3 hari', priceK: 10 },
          { duration: '7 hari', priceK: 15 },
          { duration: '14 hari', priceK: 25 },
          { duration: '1 bulan', priceK: 30 },
          { duration: '2 bulan', priceK: 50 },
          { duration: '3 bulan', priceK: 65 },
        ],
      },
      {
        name: 'Private (20 file/u)',
        items: [
          { duration: '1 hari', priceK: 11 },
          { duration: '3 hari', priceK: 15 },
          { duration: '7 hari', priceK: 25 },
          { duration: '14 hari', priceK: 35 },
          { duration: '1 bulan', priceK: 40 },
          { duration: '2 bulan', priceK: 70 },
          { duration: '3 bulan', priceK: 90 },
        ],
      },
    ],
  },

  // ================= KATEGORI 4: MUSIC APP =================
  {
    id: 'apple-music',
    name: 'Apple Music',
    category: 'music',
    rotation: 0.9,
    washiColor: 'pink',
    groups: [
      {
        name: 'Famplan',
        items: [
          { duration: '1 bulan', priceK: 23 },
          { duration: '2 bulan', priceK: 30 },
          { duration: '3 bulan', priceK: 38 },
          { duration: '4 bulan', priceK: 43 },
        ],
      },
      {
        name: 'Indplan',
        items: [{ duration: '1 bulan', priceK: 30 }],
      },
    ],
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'music',
    rotation: -0.8,
    washiColor: 'mint',
    groups: [
      {
        name: 'Individual Trial (Non Legal)',
        items: [
          { duration: '1 hari', priceK: 6 },
          { duration: '3 hari', priceK: 10 },
          { duration: '7 hari', priceK: 18 },
        ],
      },
      {
        name: 'Famplan Legal Paid (Acc Store Only)',
        items: [
          { duration: '1 bulan', priceK: 25 },
          { duration: '2 bulan', priceK: 50 },
        ],
      },
      {
        name: 'Famplan Legal Paid (Acc Customer)',
        items: [{ duration: '1 bulan', priceK: 25 }],
      },
      {
        name: 'Indplan (No Replace Legal Paid)',
        items: [
          { duration: '1 bulan', priceK: 45 },
          { duration: '2 bulan', priceK: 85 },
          { duration: '3 bulan', priceK: 160 },
        ],
      },
      {
        name: 'Student (No Replace Legal Paid)',
        items: [
          { duration: '1 bulan', priceK: 35 },
          { duration: '2 bulan', priceK: 70 },
        ],
      },
    ],
  },

  // ================= KATEGORI 5: OTHER APP =================
  {
    id: 'camscanner',
    name: 'CamScanner',
    category: 'other',
    rotation: 0.9,
    washiColor: 'cream',
    groups: [
      {
        name: 'Premium Sharing',
        items: [
          { duration: '1 hari', priceK: 2 },
          { duration: '3 hari', priceK: 3 },
          { duration: '5 hari', priceK: 4 },
          { duration: '7 hari', priceK: 5 },
          { duration: '14 hari', priceK: 9 },
          { duration: '1 bulan', priceK: 20 },
          { duration: '3 bulan', priceK: 28 },
          { duration: '6 bulan', priceK: 35 },
          { duration: '1 tahun (Garansi 6 bulan)', priceK: 38 },
          { duration: '1 tahun (Garansi 12 bulan)', priceK: 40 },
        ],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 hari', priceK: 3 },
          { duration: '3 hari', priceK: 5 },
          { duration: '5 hari', priceK: 6 },
          { duration: '7 hari', priceK: 8 },
          { duration: '14 hari', priceK: 12 },
          { duration: '1 bulan', priceK: 30 },
          { duration: '3 bulan', priceK: 40 },
          { duration: '6 bulan', priceK: 55 },
          { duration: '1 tahun (Garansi 6 bulan)', priceK: 65 },
          { duration: '1 tahun (Garansi 12 bulan)', priceK: 70 },
        ],
      },
    ],
  },
  {
    id: 'zoom',
    name: 'Zoom',
    category: 'other',
    rotation: -1.1,
    washiColor: 'pink',
    groups: [
      {
        name: '100 Peserta',
        items: [
          { duration: '1 jam', priceK: 4 },
          { duration: '1 hari', priceK: 5 },
          { duration: '7 hari', priceK: 14 },
          { duration: '14 hari', priceK: 25 },
          { duration: '1 bulan', priceK: 38 },
        ],
      },
    ],
  },
  {
    id: 'wattpad',
    name: 'Wattpad',
    category: 'other',
    rotation: 0.7,
    washiColor: 'mint',
    groups: [
      {
        name: 'Paket',
        items: [{ duration: 'Sharing 1 tahun (Garansi 6 bulan)', priceK: 20 }],
      },
    ],
  },
  {
    id: 'getcontact',
    name: 'GTC Get Contact',
    category: 'other',
    rotation: -0.9,
    washiColor: 'cream',
    groups: [
      {
        name: 'Jasa Cek GTC',
        items: [{ duration: '1 nomor', priceK: 1 }],
      },
      {
        name: 'Private',
        items: [
          { duration: '1 hari (Nogar)', priceK: 2 },
          { duration: '1 hari', priceK: 3 },
          { duration: '3 hari', priceK: 5 },
          { duration: '5 hari', priceK: 6 },
          { duration: '7 hari', priceK: 8 },
          { duration: '14 hari', priceK: 10 },
          { duration: '1 bulan (Nogar)', priceK: 10 },
          { duration: '1 bulan', priceK: 15 },
        ],
      },
    ],
  },
];
