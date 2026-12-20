# Awi Price List — @ladybgug

Website pricelist aplikasi premium bergaya **Pinkies ala Binder** dengan mode terang & gelap ("binder malam"), keranjang belanja, alur order WhatsApp 2 tahap, Lapak Testi, Kartu Loyalitas **Loyca** (QR Code & Stamp Card), dan halaman **Admin**.

Dibangun menggunakan **React + Vite + Tailwind CSS + Hash Routing (`#/`, `#/loyca`, `#/testi`, `#/admin`)** agar aman di-deploy ke **Vercel** tanpa rewrite tambahan.

## Fitur Utama
- **Daftar Harga Lengkap**: Semua kategori (Streaming, Editing, Education, Music, Other) ada di `src/data/products.ts` (format angka dalam ribuan rupiah, otomatis ditampilkan `Rp 8.000`, `Rp 2.500`, dst).
- **Order Dua Chat WhatsApp**:
  - **Chat 1 (Tanya Stok)**: Dari drawer keranjang, kirim list aplikasi & paket untuk tanya stok dulu.
  - **Chat 2 (Form Order)**: Form lengkap (`Nama`, `Merk Device`, `Kota`, `Login Web/App`, `Email opsional`) lengkap dengan sticky note pengingat SS 1x23 jam & contoh pengisian.
- **Lapak Testi (`#/testi`)**: Testimoni gaya polaroid/sticky note, fitur **Anonymous 🌸**, dan moderasi admin sebelum tampil publik.
- **Loyca Stamp Card (`#/loyca`)**: Pelanggan daftar dengan username Twitter/X, dapat kode unik & QR Code, progres 15 stamp, dan hadiah bertahap (dapat diubah di `src/config/loyca.ts`).
- **Admin Panel (`#/admin`)**: Login admin, scan QR pelanggan via kamera (`html5-qrcode`) atau ketik kode manual, beri stamp, tandai hadiah sudah ditukar, serta setujui/hapus testimoni.
- **Mode Demo Otomatis**: Jika `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` belum diisi, website otomatis berjalan memakai `localStorage` supaya langsung bisa dicoba.

## Cara Setup Supabase (Untuk Data Online)
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** → paste seluruh isi file `supabase/schema.sql` → klik **Run**.
3. Buka **Authentication → Users → Add user** → buat email & password khusus admin kamu (jangan dibagikan).
   - *Opsional keamanan ekstra*: di `supabase/schema.sql`, ubah fungsi `public.is_admin()` agar hanya mencocokkan email admin milikmu.
4. Buka **Settings → API** → salin **Project URL** dan **anon public key**. *(Jangan pernah menaruh `service_role` key di kode frontend!)*

## Cara Deploy ke Vercel
1. Push repository ini ke GitHub.
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repo ini.
3. Di bagian **Environment Variables**, tambahkan:
   - `VITE_SUPABASE_URL` = URL project Supabase kamu
   - `VITE_SUPABASE_ANON_KEY` = anon public key Supabase kamu
4. Klik **Deploy** — selesai!

## Cara Mengubah Data
- **Harga & Paket**: Edit `src/data/products.ts` (semua angka dalam ribuan rupiah, misal `8` = `Rp 8.000`, `8.5` = `Rp 8.500`).
- **Hadiah Loyca**: Edit `src/config/loyca.ts`.
- **Kontak WhatsApp / Medsos**: Edit `src/config/store.ts`.

## Mode Demo
Saat env variable Supabase belum diisi:
- Login admin demo di `#/admin`: password **`ladybgug`** (hanya aktif di mode demo lokal).
