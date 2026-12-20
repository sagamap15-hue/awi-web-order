-- =========================================================================
-- AWI PRICE LIST (@ladybgug) — SUPABASE SCHEMA & ROW LEVEL SECURITY (RLS)
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor
-- =========================================================================

-- Enable pgcrypto for UUID generation
create extension if not exists "pgcrypto";

-- 1. Tabel Pelanggan Loyca
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  username text not null,
  display_name text,
  created_at timestamptz not null default now()
);

-- 2. Tabel Stamp (1 baris = 1 stamp per transaksi)
create table if not exists public.stamps (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  note text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 3. Tabel Hadiah yang Sudah Ditukar
create table if not exists public.rewards_redeemed (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  reward_key text not null,
  redeemed_by uuid references auth.users(id),
  redeemed_at timestamptz not null default now(),
  unique(customer_id, reward_key)
);

-- 4. Tabel Testimoni (Lapak Testi)
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  app_name text not null,
  rating int not null check (rating >= 1 and rating <= 5),
  message text not null,
  is_anonymous boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved')),
  created_at timestamptz not null default now()
);

-- Index untuk performa query
create index if not exists idx_customers_code on public.customers(code);
create index if not exists idx_stamps_customer on public.stamps(customer_id);
create index if not exists idx_rewards_customer on public.rewards_redeemed(customer_id);
create index if not exists idx_testimonials_status on public.testimonials(status);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS)
-- =========================================================================
alter table public.customers enable row level security;
alter table public.stamps enable row level security;
alter table public.rewards_redeemed enable row level security;
alter table public.testimonials enable row level security;

-- Helper: Cek apakah user adalah admin (email atau metadata admin)
-- Pastikan kamu membuat akun admin di Supabase Auth (Authentication -> Users).
-- Secara default, semua akun yang login (authenticated) di proyek toko ini dianggap admin.
-- Untuk keamanan ekstra, ganti pengecekan dengan email spesifik adminmu di bawah ini!
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select auth.role() = 'authenticated';
  -- Opsional lebih ketat:
  -- select auth.jwt() ->> 'email' = 'email-admin-kamu@gmail.com';
$$;

-- CUSTOMERS
-- Publik boleh mendaftar (insert) kartu Loyca baru
create policy "public_insert_customer"
  on public.customers for insert
  to anon, authenticated
  with check (char_length(code) >= 4 and char_length(username) >= 1);

-- Publik hanya boleh membaca list lewat fungsi RPC lookup_loyca_card agar data semua pelanggan tidak bocor
-- Admin boleh membaca & mengelola semua pelanggan
create policy "admin_select_customers"
  on public.customers for select
  to authenticated
  using (public.is_admin());

create policy "admin_delete_customers"
  on public.customers for delete
  to authenticated
  using (public.is_admin());

-- STAMPS
-- Hanya admin yang boleh menambah / menghapus / membaca langsung tabel stamps
create policy "admin_all_stamps"
  on public.stamps for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- REWARDS REDEEMED
-- Hanya admin yang boleh mengubah status hadiah sudah ditukar
create policy "admin_all_rewards"
  on public.rewards_redeemed for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- TESTIMONIALS
-- Publik hanya boleh membaca testimoni yang sudah disetujui (approved)
create policy "public_read_approved_testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (status = 'approved' or public.is_admin());

-- Publik boleh mengirim testimoni baru (langsung tampil tanpa perlu acc admin)
create policy "public_insert_testimonial"
  on public.testimonials for insert
  to anon, authenticated
  with check (status = 'approved' and rating between 1 and 5);

-- Hanya admin yang boleh menyetujui (update) atau menghapus testimoni
create policy "admin_update_testimonials"
  on public.testimonials for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin_delete_testimonials"
  on public.testimonials for delete
  to authenticated
  using (public.is_admin());

-- =========================================================================
-- RPC AMAN: Publik bisa cek 1 kartu Loyca berdasarkan kodenya sendiri
-- =========================================================================
create or replace function public.lookup_loyca_card(p_code text)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_customer public.customers;
  v_stamps jsonb;
  v_rewards jsonb;
begin
  select * into v_customer
  from public.customers
  where upper(code) = upper(trim(p_code))
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'note', s.note,
    'created_at', s.created_at
  ) order by s.created_at desc), '[]'::jsonb)
  into v_stamps
  from public.stamps s
  where s.customer_id = v_customer.id;

  select coalesce(jsonb_agg(r.reward_key), '[]'::jsonb)
  into v_rewards
  from public.rewards_redeemed r
  where r.customer_id = v_customer.id;

  return jsonb_build_object(
    'id', v_customer.id,
    'code', v_customer.code,
    'username', v_customer.username,
    'display_name', v_customer.display_name,
    'created_at', v_customer.created_at,
    'stamps', v_stamps,
    'redeemed_rewards', v_rewards
  );
end;
$$;

grant execute on function public.lookup_loyca_card(text) to anon, authenticated;
