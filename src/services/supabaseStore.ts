import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ContactMessage, MenuItem, OrderRecord, ShopSettings } from '../types';

function sqlEscape(value: string | undefined | null): string {
  if (!value) return '';
  return value.replace(/'/g, "''");
}

export function buildFullSupabaseSql(
  seedMenu: MenuItem[],
  seedSettings: ShopSettings
): string {
  const menuRows = seedMenu
    .map(
      (m) =>
        `('${sqlEscape(m.id)}', '${sqlEscape(m.name)}', '${sqlEscape(m.category)}', ${Number(
          m.price
        ).toFixed(2)}, ${
          m.originalPrice !== undefined ? Number(m.originalPrice).toFixed(2) : 'NULL'
        }, ${Number(m.rating).toFixed(1)}, ${Math.round(m.reviews)}, '${sqlEscape(
          m.description
        )}', '${sqlEscape(m.image)}', '${sqlEscape(m.imagePosition ?? '')}', '${sqlEscape(
          m.prepTime
        )}', '${sqlEscape(m.calories)}', ${m.isSignature ? 'true' : 'false'}, '${sqlEscape(
          m.badge ?? ''
        )}')`
    )
    .join(',\n');

  return `-- HB Fast Food & Ice Bar — Full Live Backend Setup (Supabase)
-- Paste this into Supabase Dashboard -> SQL Editor -> Run

create table if not exists public.customer_signins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  device text not null default 'Computer',
  signed_in_at timestamptz not null default now()
);

create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  device text not null default 'Computer',
  visited_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category text not null,
  price numeric(10,2) not null default 0,
  original_price numeric(10,2),
  rating numeric(3,1) not null default 4.8,
  reviews integer not null default 10,
  description text not null default '',
  image text not null default '',
  image_position text,
  prep_time text not null default '15 min',
  calories text not null default '450 kcal',
  is_signature boolean not null default false,
  badge text,
  updated_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id text primary key,
  phone_display text not null,
  email text not null,
  location text not null,
  hours_summary text not null,
  announcement text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  date_label text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  payment_method text not null default 'COD',
  address text not null default '',
  phone text not null default '',
  customer_name text not null default '',
  status text not null default 'Confirmed',
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id text primary key,
  name text not null,
  email text not null,
  message text not null,
  date_label text not null,
  created_at timestamptz not null default now()
);

alter table public.customer_signins enable row level security;
alter table public.site_visits enable row level security;
alter table public.menu_items enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "Public access customer_signins" on public.customer_signins;
create policy "Public access customer_signins" on public.customer_signins for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public access site_visits" on public.site_visits;
create policy "Public access site_visits" on public.site_visits for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public access menu_items" on public.menu_items;
create policy "Public access menu_items" on public.menu_items for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public access store_settings" on public.store_settings;
create policy "Public access store_settings" on public.store_settings for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public access orders" on public.orders;
create policy "Public access orders" on public.orders for all to anon, authenticated using (true) with check (true);

drop policy if exists "Public access contact_messages" on public.contact_messages;
create policy "Public access contact_messages" on public.contact_messages for all to anon, authenticated using (true) with check (true);

-- Seed shop settings
insert into public.store_settings (id, phone_display, email, location, hours_summary, announcement)
values ('main', '${sqlEscape(seedSettings.phoneDisplay)}', '${sqlEscape(seedSettings.email)}', '${sqlEscape(seedSettings.location)}', '${sqlEscape(seedSettings.hoursSummary)}', '${sqlEscape(seedSettings.announcement)}')
on conflict (id) do nothing;

-- Seed current menu items
insert into public.menu_items (id, name, category, price, original_price, rating, reviews, description, image, image_position, prep_time, calories, is_signature, badge)
values
${menuRows}
on conflict (id) do nothing;

-- Enable live Realtime sync across all phones, PCs, and emails
do $$
begin
  begin alter publication supabase_realtime add table public.menu_items; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.store_settings; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.orders; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.customer_signins; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.site_visits; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.contact_messages; exception when duplicate_object then null; end;
end $$;`;
}

function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code ?? '';
  const msg = (error.message ?? '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

export function buildPhoneHref(phoneDisplay: string): string {
  const digits = phoneDisplay.replace(/[^\d+]/g, '');
  if (!digits) return 'tel:+923044930444';
  if (digits.startsWith('+')) return `tel:${digits}`;
  if (digits.startsWith('0')) return `tel:+92${digits.slice(1)}`;
  return `tel:+${digits}`;
}

export function toShopSettings(raw: {
  phoneDisplay: string;
  email: string;
  location: string;
  hoursSummary: string;
  announcement?: string;
}): ShopSettings {
  return {
    phoneDisplay: raw.phoneDisplay,
    phoneHref: buildPhoneHref(raw.phoneDisplay),
    email: raw.email,
    emailHref: `mailto:${raw.email}`,
    location: raw.location,
    hoursSummary: raw.hoursSummary,
    announcement: raw.announcement ?? '',
  };
}

export async function fetchCloudMenuItems(): Promise<{
  ok: boolean;
  needsSqlSetup: boolean;
  data: MenuItem[];
}> {
  if (!isSupabaseConfigured || !supabase) return { ok: false, needsSqlSetup: false, data: [] };
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('is_signature', { ascending: false })
      .order('name', { ascending: true });

    if (error) {
      return { ok: false, needsSqlSetup: isMissingTable(error), data: [] };
    }
    const items: MenuItem[] = (data ?? []).map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: String(r.category) as MenuItem['category'],
      price: Number(r.price),
      originalPrice: r.original_price != null ? Number(r.original_price) : undefined,
      rating: Number(r.rating ?? 4.8),
      reviews: Number(r.reviews ?? 10),
      description: String(r.description ?? ''),
      image: String(r.image ?? ''),
      imagePosition: r.image_position ? String(r.image_position) : undefined,
      prepTime: String(r.prep_time ?? '15 min'),
      calories: String(r.calories ?? '450 kcal'),
      isSignature: Boolean(r.is_signature),
      badge: r.badge ? String(r.badge) : undefined,
    }));
    return { ok: true, needsSqlSetup: false, data: items };
  } catch {
    return { ok: false, needsSqlSetup: false, data: [] };
  }
}

export async function saveCloudMenuItem(item: MenuItem): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('menu_items').upsert(
      {
        id: item.id,
        name: item.name.trim(),
        category: item.category,
        price: Number(item.price),
        original_price: item.originalPrice ?? null,
        rating: Number(item.rating),
        reviews: Math.round(item.reviews),
        description: item.description.trim(),
        image: item.image.trim(),
        image_position: item.imagePosition ?? null,
        prep_time: item.prepTime.trim(),
        calories: item.calories.trim(),
        is_signature: Boolean(item.isSignature),
        badge: item.badge?.trim() || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCloudMenuItem(id: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function fetchCloudShopSettings(): Promise<{
  ok: boolean;
  needsSqlSetup: boolean;
  data: ShopSettings | null;
}> {
  if (!isSupabaseConfigured || !supabase) return { ok: false, needsSqlSetup: false, data: null };
  try {
    const { data, error } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 'main')
      .maybeSingle();

    if (error) {
      return { ok: false, needsSqlSetup: isMissingTable(error), data: null };
    }
    if (!data) return { ok: true, needsSqlSetup: false, data: null };

    return {
      ok: true,
      needsSqlSetup: false,
      data: toShopSettings({
        phoneDisplay: String(data.phone_display),
        email: String(data.email),
        location: String(data.location),
        hoursSummary: String(data.hours_summary),
        announcement: String(data.announcement ?? ''),
      }),
    };
  } catch {
    return { ok: false, needsSqlSetup: false, data: null };
  }
}

export async function saveCloudShopSettings(settings: ShopSettings): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('store_settings').upsert(
      {
        id: 'main',
        phone_display: settings.phoneDisplay.trim(),
        email: settings.email.trim(),
        location: settings.location.trim(),
        hours_summary: settings.hoursSummary.trim(),
        announcement: settings.announcement.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function fetchCloudOrders(): Promise<{
  ok: boolean;
  needsSqlSetup: boolean;
  data: OrderRecord[];
}> {
  if (!isSupabaseConfigured || !supabase) return { ok: false, needsSqlSetup: false, data: [] };
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return { ok: false, needsSqlSetup: isMissingTable(error), data: [] };
    }
    const orders: OrderRecord[] = (data ?? []).map((r) => ({
      id: String(r.id),
      date: String(r.date_label),
      items: Array.isArray(r.items) ? (r.items as OrderRecord['items']) : [],
      subtotal: Number(r.subtotal ?? 0),
      discount: Number(r.discount ?? 0),
      deliveryFee: Number(r.delivery_fee ?? 0),
      total: Number(r.total ?? 0),
      paymentMethod: r.payment_method === 'Card' ? 'Card' : 'COD',
      address: String(r.address ?? ''),
      phone: String(r.phone ?? ''),
      customerName: String(r.customer_name ?? ''),
      status:
        r.status === 'Preparing' || r.status === 'On the Way' ? r.status : 'Confirmed',
    }));
    return { ok: true, needsSqlSetup: false, data: orders };
  } catch {
    return { ok: false, needsSqlSetup: false, data: [] };
  }
}

export async function saveCloudOrder(order: OrderRecord): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('orders').upsert(
      {
        id: order.id,
        date_label: order.date,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        delivery_fee: order.deliveryFee,
        total: order.total,
        payment_method: order.paymentMethod,
        address: order.address,
        phone: order.phone,
        customer_name: order.customerName,
        status: order.status,
      },
      { onConflict: 'id' }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function updateCloudOrderStatus(
  id: string,
  status: OrderRecord['status']
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function fetchCloudMessages(): Promise<{
  ok: boolean;
  needsSqlSetup: boolean;
  data: ContactMessage[];
}> {
  if (!isSupabaseConfigured || !supabase) return { ok: false, needsSqlSetup: false, data: [] };
  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return { ok: false, needsSqlSetup: isMissingTable(error), data: [] };
    }
    const msgs: ContactMessage[] = (data ?? []).map((r) => ({
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      message: String(r.message),
      date: String(r.date_label),
    }));
    return { ok: true, needsSqlSetup: false, data: msgs };
  } catch {
    return { ok: false, needsSqlSetup: false, data: [] };
  }
}

export async function saveCloudMessage(msg: ContactMessage): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('contact_messages').insert({
      id: msg.id,
      name: msg.name.trim(),
      email: msg.email.trim(),
      message: msg.message.trim(),
      date_label: msg.date,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCloudMessage(id: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCloudOrder(id: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('orders').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function seedCloudMenuItems(items: MenuItem[]): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase || items.length === 0) return false;
  try {
    const rows = items.map((item) => ({
      id: item.id,
      name: item.name.trim(),
      category: item.category,
      price: Number(item.price),
      original_price: item.originalPrice ?? null,
      rating: Number(item.rating),
      reviews: Math.round(item.reviews),
      description: item.description.trim(),
      image: item.image.trim(),
      image_position: item.imagePosition ?? null,
      prep_time: item.prepTime.trim(),
      calories: item.calories.trim(),
      is_signature: Boolean(item.isSignature),
      badge: item.badge?.trim() || null,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase
      .from('menu_items')
      .upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
    return !error;
  } catch {
    return false;
  }
}

let channelCounter = 0;

export function subscribeToStoreChanges(onChange: () => void): () => void {
  if (!isSupabaseConfigured || !supabase) return () => {};
  try {
    channelCounter += 1;
    const channelName = `hb-live-backend-sync-${channelCounter}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'store_settings' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customer_signins' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_visits' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, onChange)
      .subscribe();

    return () => {
      try {
        void supabase?.removeChannel(channel);
      } catch {
        // Ignore teardown errors
      }
    };
  } catch {
    return () => {};
  }
}
