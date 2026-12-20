import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { generateLoycaCode } from '../utils/format';

export interface StampEntry {
  id: string;
  note?: string | null;
  created_at: string;
}

export interface LoycaCard {
  id: string;
  code: string;
  username: string;
  display_name?: string | null;
  created_at: string;
  stamps: StampEntry[];
  redeemed_rewards: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  app_name: string;
  rating: number;
  message: string;
  is_anonymous: boolean;
  status: 'pending' | 'approved';
  created_at: string;
}

const DEMO_KEYS = {
  customers: 'awi_customers_v2',
  testimonials: 'awi_testimonials_v2',
  adminSession: 'awi_admin_session_v2',
};

const SEEDED_DEMO_CUSTOMERS: LoycaCard[] = [];

const SEEDED_DEMO_TESTIMONIALS: Testimonial[] = [];

function readDemo<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeDemo<T>(key: string, val: T) {
  localStorage.setItem(key, JSON.stringify(val));
}

function ensureDemoSeeded() {
  if (!localStorage.getItem(DEMO_KEYS.customers)) {
    writeDemo(DEMO_KEYS.customers, SEEDED_DEMO_CUSTOMERS);
  }
  if (!localStorage.getItem(DEMO_KEYS.testimonials)) {
    writeDemo(DEMO_KEYS.testimonials, SEEDED_DEMO_TESTIMONIALS);
  }
}

// =========================================================================
// LOYCA (CUSTOMER CARDS)
// =========================================================================

export async function createLoycaCard(usernameRaw: string, displayNameRaw?: string): Promise<LoycaCard> {
  const cleanUser = usernameRaw.trim().replace(/^@+/, '');
  const cleanDisplay = (displayNameRaw || '').trim() || cleanUser;
  const code = generateLoycaCode();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('customers')
      .insert({
        code,
        username: cleanUser,
        display_name: cleanDisplay,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      code: data.code,
      username: data.username,
      display_name: data.display_name,
      created_at: data.created_at,
      stamps: [],
      redeemed_rewards: [],
    };
  }

  ensureDemoSeeded();
  const list = readDemo<LoycaCard[]>(DEMO_KEYS.customers, SEEDED_DEMO_CUSTOMERS);
  const newCard: LoycaCard = {
    id: `demo-${Date.now()}`,
    code,
    username: cleanUser,
    display_name: cleanDisplay,
    created_at: new Date().toISOString(),
    stamps: [],
    redeemed_rewards: [],
  };
  writeDemo(DEMO_KEYS.customers, [newCard, ...list]);
  return newCard;
}

export async function lookupLoycaCard(codeRaw: string): Promise<LoycaCard | null> {
  const cleanCode = codeRaw.trim().toUpperCase();
  if (!cleanCode) return null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('lookup_loyca_card', { p_code: cleanCode });
    if (error) throw new Error(error.message);
    if (!data) return null;
    return data as LoycaCard;
  }

  ensureDemoSeeded();
  const list = readDemo<LoycaCard[]>(DEMO_KEYS.customers, SEEDED_DEMO_CUSTOMERS);
  return list.find((c) => c.code.toUpperCase() === cleanCode) || null;
}

export async function listAllCustomersAdmin(): Promise<LoycaCard[]> {
  if (isSupabaseConfigured && supabase) {
    const { data: customers, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);

    const { data: stamps } = await supabase.from('stamps').select('*').order('created_at', { ascending: false });
    const { data: rewards } = await supabase.from('rewards_redeemed').select('*');

    return (customers || []).map((c) => ({
      id: c.id,
      code: c.code,
      username: c.username,
      display_name: c.display_name,
      created_at: c.created_at,
      stamps: (stamps || [])
        .filter((s) => s.customer_id === c.id)
        .map((s) => ({ id: s.id, note: s.note, created_at: s.created_at })),
      redeemed_rewards: (rewards || [])
        .filter((r) => r.customer_id === c.id)
        .map((r) => r.reward_key),
    }));
  }

  ensureDemoSeeded();
  return readDemo<LoycaCard[]>(DEMO_KEYS.customers, SEEDED_DEMO_CUSTOMERS);
}

export async function addStampAdmin(customerId: string, note?: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('stamps').insert({
      customer_id: customerId,
      note: note?.trim() || 'Transaksi selesai',
    });
    if (error) throw new Error(error.message);
    return;
  }

  ensureDemoSeeded();
  const list = readDemo<LoycaCard[]>(DEMO_KEYS.customers, SEEDED_DEMO_CUSTOMERS);
  const updated = list.map((c) => {
    if (c.id !== customerId) return c;
    const entry: StampEntry = {
      id: `s-${Date.now()}`,
      note: note?.trim() || 'Transaksi selesai',
      created_at: new Date().toISOString(),
    };
    return { ...c, stamps: [entry, ...c.stamps] };
  });
  writeDemo(DEMO_KEYS.customers, updated);
}

export async function removeLatestStampAdmin(customerId: string, stampId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('stamps').delete().eq('id', stampId);
    if (error) throw new Error(error.message);
    return;
  }

  ensureDemoSeeded();
  const list = readDemo<LoycaCard[]>(DEMO_KEYS.customers, SEEDED_DEMO_CUSTOMERS);
  const updated = list.map((c) => {
    if (c.id !== customerId) return c;
    return { ...c, stamps: c.stamps.filter((s) => s.id !== stampId) };
  });
  writeDemo(DEMO_KEYS.customers, updated);
}

export async function toggleRewardRedeemedAdmin(
  customerId: string,
  rewardKey: string,
  markRedeemed: boolean
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    if (markRedeemed) {
      const { error } = await supabase
        .from('rewards_redeemed')
        .upsert({ customer_id: customerId, reward_key: rewardKey }, { onConflict: 'customer_id,reward_key' });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase
        .from('rewards_redeemed')
        .delete()
        .eq('customer_id', customerId)
        .eq('reward_key', rewardKey);
      if (error) throw new Error(error.message);
    }
    return;
  }

  ensureDemoSeeded();
  const list = readDemo<LoycaCard[]>(DEMO_KEYS.customers, SEEDED_DEMO_CUSTOMERS);
  const updated = list.map((c) => {
    if (c.id !== customerId) return c;
    const set = new Set(c.redeemed_rewards);
    if (markRedeemed) set.add(rewardKey);
    else set.delete(rewardKey);
    return { ...c, redeemed_rewards: Array.from(set) };
  });
  writeDemo(DEMO_KEYS.customers, updated);
}

// =========================================================================
// TESTIMONIALS (LAPAK TESTI)
// =========================================================================

export async function getApprovedTestimonials(): Promise<Testimonial[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Testimonial[];
  }

  ensureDemoSeeded();
  const list = readDemo<Testimonial[]>(DEMO_KEYS.testimonials, SEEDED_DEMO_TESTIMONIALS);
  return list.filter((t) => t.status === 'approved');
}

export async function getAllTestimonialsAdmin(): Promise<Testimonial[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Testimonial[];
  }

  ensureDemoSeeded();
  return readDemo<Testimonial[]>(DEMO_KEYS.testimonials, SEEDED_DEMO_TESTIMONIALS);
}

export async function submitTestimonial(input: {
  name: string;
  app_name: string;
  rating: number;
  message: string;
  is_anonymous: boolean;
}): Promise<void> {
  const safeName = input.is_anonymous ? 'Anonymous' : input.name.trim() || 'Pembeli';

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('testimonials').insert({
      name: safeName,
      app_name: input.app_name.trim(),
      rating: input.rating,
      message: input.message.trim(),
      is_anonymous: input.is_anonymous,
      status: 'approved',
    });
    if (error) throw new Error(error.message);
    return;
  }

  ensureDemoSeeded();
  const list = readDemo<Testimonial[]>(DEMO_KEYS.testimonials, SEEDED_DEMO_TESTIMONIALS);
  const newItem: Testimonial = {
    id: `t-${Date.now()}`,
    name: safeName,
    app_name: input.app_name.trim(),
    rating: input.rating,
    message: input.message.trim(),
    is_anonymous: input.is_anonymous,
    status: 'approved',
    created_at: new Date().toISOString(),
  };
  writeDemo(DEMO_KEYS.testimonials, [newItem, ...list]);
}

export async function updateTestimonialStatusAdmin(
  id: string,
  status: 'approved' | 'pending'
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('testimonials').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  ensureDemoSeeded();
  const list = readDemo<Testimonial[]>(DEMO_KEYS.testimonials, SEEDED_DEMO_TESTIMONIALS);
  writeDemo(
    DEMO_KEYS.testimonials,
    list.map((t) => (t.id === id ? { ...t, status } : t))
  );
}

export async function deleteTestimonialAdmin(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  ensureDemoSeeded();
  const list = readDemo<Testimonial[]>(DEMO_KEYS.testimonials, SEEDED_DEMO_TESTIMONIALS);
  writeDemo(
    DEMO_KEYS.testimonials,
    list.filter((t) => t.id !== id)
  );
}

// =========================================================================
// ADMIN AUTH (Supabase Auth in live mode, password gate in demo mode)
// =========================================================================

export async function checkAdminSession(): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    return Boolean(data.session);
  }
  return localStorage.getItem(DEMO_KEYS.adminSession) === 'true';
}

export async function signInAdmin(email: string, password: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return;
  }

  if (password.trim() !== 'ladybgug') {
    throw new Error('Password admin tidak sesuai.');
  }
  localStorage.setItem(DEMO_KEYS.adminSession, 'true');
}

export async function signOutAdmin(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  localStorage.removeItem(DEMO_KEYS.adminSession);
}
