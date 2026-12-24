import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CustomerSignInRecord, PageRoute, SiteVisitRecord } from '../types';

export const SUPABASE_SETUP_SQL = `-- HB Fast Food & Ice Bar — Customer & Visit Tables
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

alter table public.customer_signins enable row level security;
alter table public.site_visits enable row level security;

drop policy if exists "Allow public insert signins" on public.customer_signins;
create policy "Allow public insert signins"
  on public.customer_signins for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public read signins" on public.customer_signins;
create policy "Allow public read signins"
  on public.customer_signins for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert visits" on public.site_visits;
create policy "Allow public insert visits"
  on public.site_visits for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public read visits" on public.site_visits;
create policy "Allow public read visits"
  on public.site_visits for select
  to anon, authenticated
  using (true);`;

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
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

export interface CloudSyncResult<T> {
  ok: boolean;
  configured: boolean;
  needsSqlSetup: boolean;
  data: T;
  error?: string;
}

export async function fetchCloudSignIns(): Promise<CloudSyncResult<CustomerSignInRecord[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, configured: false, needsSqlSetup: false, data: [] };
  }

  try {
    const { data, error } = await supabase
      .from('customer_signins')
      .select('id, name, email, device, signed_in_at')
      .order('signed_in_at', { ascending: false })
      .limit(100);

    if (error) {
      return {
        ok: false,
        configured: true,
        needsSqlSetup: isMissingTableError(error),
        data: [],
        error: error.message,
      };
    }

    const mapped: CustomerSignInRecord[] = (data ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      device: row.device === 'Mobile' ? 'Mobile' : 'Computer',
      signedInAt: formatTimestamp(String(row.signed_in_at)),
    }));

    return { ok: true, configured: true, needsSqlSetup: false, data: mapped };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      needsSqlSetup: false,
      data: [],
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function recordCloudSignIn(entry: {
  name: string;
  email: string;
  device: 'Mobile' | 'Computer';
}): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('customer_signins').insert({
      name: entry.name.trim(),
      email: entry.email.trim(),
      device: entry.device,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function fetchCloudVisits(): Promise<CloudSyncResult<SiteVisitRecord[]>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, configured: false, needsSqlSetup: false, data: [] };
  }

  try {
    const { data, error } = await supabase
      .from('site_visits')
      .select('id, page, device, visited_at')
      .order('visited_at', { ascending: false })
      .limit(100);

    if (error) {
      return {
        ok: false,
        configured: true,
        needsSqlSetup: isMissingTableError(error),
        data: [],
        error: error.message,
      };
    }

    const mapped: SiteVisitRecord[] = (data ?? []).map((row) => ({
      id: String(row.id),
      page: String(row.page) as PageRoute,
      device: row.device === 'Mobile' ? 'Mobile' : 'Computer',
      visitedAt: formatTimestamp(String(row.visited_at)),
    }));

    return { ok: true, configured: true, needsSqlSetup: false, data: mapped };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      needsSqlSetup: false,
      data: [],
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function recordCloudVisit(entry: {
  page: PageRoute;
  device: 'Mobile' | 'Computer';
}): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('site_visits').insert({
      page: entry.page,
      device: entry.device,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCloudSignIn(id: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('customer_signins').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
}

export async function clearAllCloudSignIns(): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('customer_signins').delete().not('id', 'is', null);
    return !error;
  } catch {
    return false;
  }
}

export async function clearAllCloudVisits(): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { error } = await supabase.from('site_visits').delete().not('id', 'is', null);
    return !error;
  } catch {
    return false;
  }
}
