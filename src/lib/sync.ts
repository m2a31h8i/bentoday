import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppState, CloudSyncConfig } from '../types';

const STATE_KEY = 'bentoday_app_state_v3';
const LEGACY_STATE_KEYS = ['bentoday_app_state_v1', 'bentoday_app_state_v2'];
const SYNC_KEY = 'bentoday_sync_config_v1';

export function loadLocalState(): AppState | null {
  try {
    LEGACY_STATE_KEYS.forEach((k) => localStorage.removeItem(k));
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppState;
  } catch {
    return null;
  }
}

export function saveLocalState(state: AppState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded (e.g. many large photos)
  }
}

export function loadSyncConfig(): CloudSyncConfig {
  try {
    const raw = localStorage.getItem(SYNC_KEY);
    if (!raw) return { supabaseUrl: '', supabaseAnonKey: '' };
    return JSON.parse(raw) as CloudSyncConfig;
  } catch {
    return { supabaseUrl: '', supabaseAnonKey: '' };
  }
}

export function saveSyncConfig(cfg: CloudSyncConfig): void {
  localStorage.setItem(SYNC_KEY, JSON.stringify(cfg));
}

export function getSupabaseClient(cfg: CloudSyncConfig): SupabaseClient | null {
  if (!cfg.supabaseUrl?.trim() || !cfg.supabaseAnonKey?.trim()) return null;
  try {
    return createClient(cfg.supabaseUrl.trim(), cfg.supabaseAnonKey.trim());
  } catch {
    return null;
  }
}

export const SUPABASE_SETUP_SQL = `-- Run once in your Supabase SQL Editor for BentoDay Cloud Sync
create table if not exists public.bentoday_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.bentoday_states enable row level security;

create policy "Users manage own BentoDay state"
  on public.bentoday_states
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);`;

export async function pushStateToCloud(
  client: SupabaseClient,
  state: AppState
): Promise<{ ok: boolean; error?: string; syncedAt?: string }> {
  try {
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData.user) return { ok: false, error: 'Please sign in first.' };
    const nowIso = new Date().toISOString();
    const { error } = await client.from('bentoday_states').upsert({
      user_id: userData.user.id,
      payload: state,
      updated_at: nowIso,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, syncedAt: nowIso };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Sync failed.' };
  }
}

export async function pullStateFromCloud(
  client: SupabaseClient
): Promise<{ ok: boolean; state?: AppState; error?: string }> {
  try {
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData.user) return { ok: false, error: 'Please sign in first.' };
    const { data, error } = await client
      .from('bentoday_states')
      .select('payload')
      .eq('user_id', userData.user.id)
      .maybeSingle();
    if (error) return { ok: false, error: error.message };
    if (!data?.payload) return { ok: false, error: 'No cloud backup found yet. Push first!' };
    return { ok: true, state: data.payload as AppState };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Pull failed.' };
  }
}

export function exportStateAsJson(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bentoday-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
