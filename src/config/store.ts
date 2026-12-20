export const STORE_CONFIG = {
  name: 'Awi Price List',
  handle: '@ladybgug',
  whatsappDisplay: '088287379250',
  whatsappNumber: '6288287379250',
  twitterUrl: 'https://x.com/ladybgug',
  instagramUrl: 'https://instagram.com/ladybgug',
  testimonialPadletUrl: 'https://padlet.com/kioschiki/awi-s-testimonial-5rz4m4bjx4zzmoct',
  mascotImage: '/assets/aistudio/IMG_9827_a8490d84.jpeg',
  tagline: 'catatan harga aplikasi premium kesayangan kamu — ready stock, amanah & super ramah!',
  marqueeItems: [
    'ready stock',
    'garansi sesuai paket',
    'proses cepat',
    'trusted @ladybgug',
    'tanya stok dulu ya kak',
    'kumpulkan stamp loyca',
  ],
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
