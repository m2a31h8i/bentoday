import React, { useState } from 'react';
import {
  Cloud,
  CloudOff,
  Copy,
  Download,
  ExternalLink,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { AppState, BuiltInTab, CloudSyncConfig, CustomModule, CustomThemeColors, FoodId, UserProfile } from '../types';
import { CORE_LOCKED_TABS } from '../lib/seed';
import {
  exportStateAsJson,
  getSupabaseClient,
  LocalProfileMeta,
  pullStateFromCloud,
  pushStateToCloud,
  SUPABASE_SETUP_SQL,
} from '../lib/sync';
import { FoodDoodle } from './FoodDoodles';
import { DEFAULT_CUSTOM_COLORS, FoodPicker, MODULE_META, THEME_OPTIONS } from './FoodPicker';
import { InstallAppButton } from './InstallButton';

interface SettingsViewProps {
  state: AppState;
  profiles: LocalProfileMeta[];
  activeProfileId: string;
  onSwitchProfile: (id: string) => void;
  onCreateProfile: (label: string) => void;
  onDeleteProfile: (id: string) => void;
  syncConfig: CloudSyncConfig;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onToggleTab: (tab: BuiltInTab) => void;
  onAddCustomModule: (mod: Omit<CustomModule, 'id' | 'items' | 'count'>) => void;
  onSaveSyncConfig: (cfg: CloudSyncConfig) => void;
  onReplaceState: (next: AppState) => void;
  onResetDemo: () => void;
  onOpenWidgetMode: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  profiles,
  activeProfileId,
  onSwitchProfile,
  onCreateProfile,
  onDeleteProfile,
  syncConfig,
  onUpdateProfile,
  onToggleTab,
  onAddCustomModule,
  onSaveSyncConfig,
  onReplaceState,
  onResetDemo,
  onOpenWidgetMode,
}) => {
  const { profile } = state;
  const [newUserName, setNewUserName] = useState('');
  const customColors = profile.customColors || DEFAULT_CUSTOM_COLORS;

  const setCustomColor = (key: keyof CustomThemeColors, val: string) => {
    onUpdateProfile({
      theme: 'custom',
      customColors: { ...customColors, [key]: val },
    });
  };

  // Custom module form
  const [cmTitle, setCmTitle] = useState('');
  const [cmDesc, setCmDesc] = useState('');
  const [cmMode, setCmMode] = useState<'checklist' | 'counter'>('checklist');
  const [cmTarget, setCmTarget] = useState(50);
  const [cmUnit, setCmUnit] = useState('sessions');
  const [cmFood, setCmFood] = useState<FoodId>('sushi');

  // Cloud sync form
  const [sbUrl, setSbUrl] = useState(syncConfig.supabaseUrl || '');
  const [sbKey, setSbKey] = useState(syncConfig.supabaseAnonKey || '');
  const [email, setEmail] = useState(syncConfig.userEmail || '');
  const [password, setPassword] = useState('');
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmTitle.trim()) return;
    onAddCustomModule({
      title: cmTitle.trim(),
      description: cmDesc.trim(),
      food: cmFood,
      mode: cmMode,
      target: Math.max(1, cmTarget),
      unit: cmUnit.trim() || 'pts',
    });
    setCmTitle('');
    setCmDesc('');
  };

  const handleCloudAction = async (action: 'signup' | 'signin' | 'signout' | 'push' | 'pull') => {
    const nextCfg: CloudSyncConfig = { ...syncConfig, supabaseUrl: sbUrl.trim(), supabaseAnonKey: sbKey.trim() };
    onSaveSyncConfig(nextCfg);
    const client = getSupabaseClient(nextCfg);
    if (!client) {
      setSyncMsg('Please paste your Supabase Project URL and Anon Key first.');
      return;
    }
    setBusy(true);
    setSyncMsg(null);
    try {
      if (action === 'signup') {
        const { error } = await client.auth.signUp({ email, password });
        setSyncMsg(error ? error.message : 'Account created! Check email (if required) or Sign In.');
      } else if (action === 'signin') {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) setSyncMsg(error.message);
        else {
          onSaveSyncConfig({ ...nextCfg, userEmail: email });
          setSyncMsg('Signed in! You can now Push / Pull across devices.');
        }
      } else if (action === 'signout') {
        await client.auth.signOut();
        onSaveSyncConfig({ ...nextCfg, userEmail: undefined });
        setSyncMsg('Signed out. Staying in offline-first local mode.');
      } else if (action === 'push') {
        const res = await pushStateToCloud(client, state);
        if (res.ok) {
          onSaveSyncConfig({ ...nextCfg, lastSyncedAt: res.syncedAt });
          setSyncMsg('Pushed to cloud successfully!');
        } else setSyncMsg(res.error || 'Push failed.');
      } else if (action === 'pull') {
        const res = await pullStateFromCloud(client);
        if (res.ok && res.state) {
          onReplaceState(res.state);
          onSaveSyncConfig({ ...nextCfg, lastSyncedAt: new Date().toISOString() });
          setSyncMsg('Pulled latest cloud data onto this device!');
        } else setSyncMsg(res.error || 'Pull failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppState;
      if (parsed?.profile && Array.isArray(parsed.tasks)) {
        onReplaceState(parsed);
        setSyncMsg('Backup imported successfully!');
      } else {
        setSyncMsg('That file does not look like a BentoDay backup.');
      }
    } catch {
      setSyncMsg('Could not read JSON file.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Personal Profile */}
      <div className="doodle-card p-5 space-y-4">
        <div className="flex items-center gap-3">
          <FoodDoodle food="sushi" size={42} />
          <div>
            <h2 className="font-display text-2xl font-bold">Make It Yours</h2>
            <p className="font-hand text-lg text-[var(--ink-soft)]">Anyone can personalize this planner in seconds!</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="text-xs font-bold space-y-1 block">
            <span className="text-[var(--ink-soft)]">Your Name</span>
            <input
              value={profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
              placeholder="Enter any name..."
              className="doodle-input w-full"
            />
          </label>
          <label className="text-xs font-bold space-y-1 block">
            <span className="text-[var(--ink-soft)]">Planner Title</span>
            <input
              value={profile.plannerTitle}
              onChange={(e) => onUpdateProfile({ plannerTitle: e.target.value })}
              placeholder="BentoDay"
              className="doodle-input w-full"
            />
          </label>
          <label className="text-xs font-bold space-y-1 block">
            <span className="text-[var(--ink-soft)]">Currency</span>
            <select
              value={profile.currency}
              onChange={(e) => onUpdateProfile({ currency: e.target.value })}
              className="doodle-input w-full"
            >
              <option value="₹">₹ INR</option>
              <option value="$">$ USD</option>
              <option value="€">€ EUR</option>
              <option value="£">£ GBP</option>
              <option value="¥">¥ JPY</option>
            </select>
          </label>
          <label className="text-xs font-bold space-y-1 block">
            <span className="text-[var(--ink-soft)]">Water Goal (glasses/day)</span>
            <input
              type="number"
              min={1}
              max={20}
              value={profile.waterGoal}
              onChange={(e) => onUpdateProfile({ waterGoal: Math.max(1, Number(e.target.value) || 8) })}
              className="doodle-input w-full"
            />
          </label>
        </div>
      </div>

      {/* Multi-User Profiles */}
      <div className="doodle-card p-5 space-y-3">
        <div>
          <h3 className="font-display text-xl font-bold flex items-center gap-2">
            <Users size={20} /> Users & Separate Planners
          </h3>
          <p className="text-xs font-bold text-[var(--ink-soft)]">
            Multiple people can use this device with completely separate tasks, habits, and themes!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {profiles.map((p) => {
            const active = p.id === activeProfileId;
            return (
              <div
                key={p.id}
                className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 ${
                  active
                    ? 'border-[var(--ink)] bg-[var(--accent-soft)] shadow-[2px_2px_0_var(--shadow)]'
                    : 'border-[var(--ink)]/35 bg-[var(--surface-2)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSwitchProfile(p.id)}
                  className="font-display text-xs font-bold cursor-pointer"
                >
                  {p.label} {active ? '(Active)' : ''}
                </button>
                {profiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Delete user "${p.label}" and all their data?`)) onDeleteProfile(p.id);
                    }}
                    className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer"
                    title="Delete user"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const label = newUserName.trim();
            if (!label) return;
            onCreateProfile(label);
            setNewUserName('');
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            placeholder="New user name (e.g. Alex, Sam)..."
            className="doodle-input flex-1 min-w-[200px] text-xs"
            required
          />
          <button type="submit" className="doodle-btn doodle-btn-primary px-4 py-1.5 text-xs">
            <Plus size={14} /> Add User
          </button>
        </form>
      </div>

      {/* Switchable Themes + Custom Color Picker */}
      <div className="doodle-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold flex items-center gap-2">
              <Palette size={20} /> Themes & Custom Colors
            </h3>
            <p className="text-xs font-bold text-[var(--ink-soft)]">
              Pick from 8 cute preset themes or build your very own color palette!
            </p>
          </div>
          {profile.theme === 'custom' && (
            <button
              type="button"
              onClick={() => onUpdateProfile({ customColors: DEFAULT_CUSTOM_COLORS })}
              className="doodle-btn doodle-btn-secondary px-3 py-1 text-xs"
            >
              Reset Colors
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THEME_OPTIONS.map((t) => {
            const active = profile.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateProfile({ theme: t.id })}
                className={`rounded-2xl border-[2.5px] p-3.5 text-left cursor-pointer transition ${
                  active
                    ? 'border-[var(--ink)] bg-[var(--accent-soft)] shadow-[3px_4px_0_var(--shadow-strong)] -translate-y-0.5'
                    : 'border-[var(--ink)]/35 bg-[var(--surface-2)] hover:border-[var(--ink)]'
                }`}
              >
                <div className="flex gap-1.5 mb-2">
                  {t.swatches.map((hex) => (
                    <span key={hex} className="w-6 h-6 rounded-full border-2 border-[#463529]" style={{ backgroundColor: hex }} />
                  ))}
                </div>
                <div className="font-display font-bold text-sm">{t.name}</div>
                <div className="text-xs font-bold text-[var(--ink-soft)]">{t.desc}</div>
              </button>
            );
          })}
        </div>

        {/* Always-accessible custom color picker */}
        <div className="rounded-2xl border-2 border-dashed border-[var(--ink-faint)] bg-[var(--surface-2)] p-4 space-y-2.5">
          <div className="font-display text-sm font-bold">
            Pick Your Own Colors {profile.theme !== 'custom' && <span className="text-xs text-[var(--ink-soft)] font-body">(picking any color activates Custom mode)</span>}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(
              [
                ['bg', 'Paper Bg'],
                ['surface', 'Cards'],
                ['accent', 'Accent 1'],
                ['accent2', 'Accent 2'],
                ['accent3', 'Highlight'],
                ['ink', 'Doodle Ink'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex flex-col items-center gap-1.5 rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--surface)] p-2 cursor-pointer">
                <input
                  type="color"
                  value={customColors[key]}
                  onChange={(e) => setCustomColor(key, e.target.value)}
                  className="w-10 h-10 rounded-xl border-2 border-[var(--ink)] cursor-pointer bg-transparent p-0"
                />
                <span className="text-[11px] font-bold">{label}</span>
                <span className="text-[9px] font-mono text-[var(--ink-faint)] uppercase">{customColors[key]}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Customize Modules (Add/Drop) */}
      <div className="doodle-card p-5 space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold">Customize Modules</h3>
          <p className="text-xs font-bold text-[var(--ink-soft)]">
            Turn off tabs you don’t need, or create your own custom everyday tracker below!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {MODULE_META.map((m) => {
            const locked = CORE_LOCKED_TABS.includes(m.id);
            const on = profile.enabledTabs.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                disabled={locked}
                onClick={() => onToggleTab(m.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-2xl border-2 text-left transition ${
                  on
                    ? 'border-[var(--ink)] bg-[var(--surface)] shadow-[2px_2px_0_var(--shadow)]'
                    : 'border-[var(--ink)]/25 bg-[var(--surface-2)] opacity-60'
                } ${locked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <FoodDoodle food={m.food} size={28} />
                <div className="flex-1 min-w-0">
                  <div className="font-display text-xs font-bold truncate">{m.label}</div>
                  <div className="text-[10px] font-bold text-[var(--ink-soft)] truncate">{m.desc}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border border-[var(--ink)] ${on ? 'bg-[var(--accent)] text-[#1f2a1b]' : 'bg-[var(--surface-2)]'}`}>
                  {locked ? 'Core' : on ? 'ON' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Create Custom Module */}
        <form onSubmit={handleAddCustom} className="rounded-2xl border-2 border-dashed border-[var(--ink-faint)] bg-[var(--surface-2)] p-4 space-y-3">
          <h4 className="font-display text-base font-bold flex items-center gap-1.5">
            <Plus size={16} /> Add Your Own Custom Module
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input value={cmTitle} onChange={(e) => setCmTitle(e.target.value)} placeholder="e.g. DSA Practice, Guitar, Korean" className="doodle-input sm:col-span-2 text-xs" required />
            <select value={cmMode} onChange={(e) => setCmMode(e.target.value as 'checklist' | 'counter')} className="doodle-input text-xs">
              <option value="checklist">Checklist Tracker</option>
              <option value="counter">Goal Counter</option>
            </select>
            <button type="submit" className="doodle-btn doodle-btn-primary text-xs">Add Module</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input value={cmDesc} onChange={(e) => setCmDesc(e.target.value)} placeholder="Short subtitle (optional)" className="doodle-input text-xs" />
            {cmMode === 'counter' && (
              <>
                <input type="number" min={1} value={cmTarget} onChange={(e) => setCmTarget(Number(e.target.value) || 10)} placeholder="Target" className="doodle-input text-xs" />
                <input value={cmUnit} onChange={(e) => setCmUnit(e.target.value)} placeholder="Unit (hours, songs...)" className="doodle-input text-xs" />
              </>
            )}
          </div>
          <FoodPicker value={cmFood} onChange={setCmFood} compact />
        </form>
      </div>

      {/* Mobile PWA & Widget Mode */}
      <div className="doodle-card p-5 space-y-3 bg-[var(--sky-pill)]" style={{ color: '#2b3e52' }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold flex items-center gap-2">
              <Smartphone size={20} /> Mobile App & Home Screen Widget
            </h3>
            <p className="text-xs font-bold opacity-85 mt-0.5">
              Works as an installable mobile app (PWA) with a compact live widget screen!
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <InstallAppButton label="One-Click Install" />
            <button type="button" onClick={onOpenWidgetMode} className="doodle-btn doodle-btn-secondary px-4 py-2 text-xs">
              <ExternalLink size={14} /> Open Widget Mode
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-bold">
          <div className="rounded-2xl border-2 border-[#2b3e52]/40 bg-white/75 p-3 space-y-1">
            <div className="font-display text-sm">Install on Phone (PWA)</div>
            <p className="opacity-85">
              <strong>Android (Chrome):</strong> Menu (⋮) → “Add to Home screen” / “Install app”.<br />
              <strong>iPhone (Safari):</strong> Share icon → “Add to Home Screen”.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[#2b3e52]/40 bg-white/75 p-3 space-y-1">
            <div className="font-display text-sm">Home Screen Widget</div>
            <p className="opacity-85">
              Pure websites can’t place OS-native widgets directly without a wrapper. Use <strong>Widget Mode (`?widget=1`)</strong> as a pinned shortcut — or wrap this app with <strong>Capacitor / Android Widget</strong> or <strong>iOS Scriptable</strong> later for a live wallpaper widget!
            </p>
          </div>
        </div>
      </div>

      {/* Cloud Sync & Backups */}
      <div className="doodle-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold flex items-center gap-2">
              {syncConfig.userEmail ? <Cloud size={20} className="text-[var(--accent-deep)]" /> : <CloudOff size={20} className="text-[var(--ink-faint)]" />}
              Cloud Sync & Backup
            </h3>
            <p className="text-xs font-bold text-[var(--ink-soft)]">
              {syncConfig.userEmail
                ? `Signed in as ${syncConfig.userEmail}${syncConfig.lastSyncedAt ? ` · Last synced ${new Date(syncConfig.lastSyncedAt).toLocaleTimeString()}` : ''}`
                : 'Currently saving locally on this device. Connect Supabase to sync phone & laptop!'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => exportStateAsJson(state)} className="doodle-btn doodle-btn-secondary px-3 py-1.5 text-xs">
              <Download size={13} /> Export JSON
            </button>
            <label className="doodle-btn doodle-btn-secondary px-3 py-1.5 text-xs cursor-pointer">
              <Upload size={13} /> Import JSON
              <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={sbUrl}
            onChange={(e) => setSbUrl(e.target.value)}
            placeholder="Supabase Project URL (https://xxx.supabase.co)"
            className="doodle-input text-xs"
          />
          <input
            value={sbKey}
            onChange={(e) => setSbKey(e.target.value)}
            placeholder="Supabase Anon Public Key"
            className="doodle-input text-xs"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="doodle-input text-xs"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 chars)"
            className="doodle-input text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {!syncConfig.userEmail ? (
            <>
              <button type="button" disabled={busy} onClick={() => handleCloudAction('signin')} className="doodle-btn doodle-btn-primary px-4 py-1.5 text-xs">Sign In</button>
              <button type="button" disabled={busy} onClick={() => handleCloudAction('signup')} className="doodle-btn doodle-btn-warm px-4 py-1.5 text-xs">Create Account</button>
            </>
          ) : (
            <>
              <button type="button" disabled={busy} onClick={() => handleCloudAction('push')} className="doodle-btn doodle-btn-primary px-4 py-1.5 text-xs">
                <RefreshCw size={13} /> Push to Cloud
              </button>
              <button type="button" disabled={busy} onClick={() => handleCloudAction('pull')} className="doodle-btn doodle-btn-warm px-4 py-1.5 text-xs">
                Pull Latest
              </button>
              <button type="button" disabled={busy} onClick={() => handleCloudAction('signout')} className="doodle-btn doodle-btn-secondary px-4 py-1.5 text-xs">
                Sign Out
              </button>
            </>
          )}
        </div>

        {syncMsg && (
          <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--accent-3-soft)] px-3 py-2 text-xs font-bold text-[#463529]">
            {syncMsg}
          </div>
        )}

        <details className="rounded-2xl border-2 border-dashed border-[var(--ink-faint)] p-3 bg-[var(--surface-2)]">
          <summary className="font-display text-xs font-bold cursor-pointer">
            Show 1-time Supabase SQL setup table
          </summary>
          <div className="relative mt-2">
            <pre className="text-[11px] overflow-x-auto bg-[#23201e] text-[#fff6e5] rounded-xl p-3">{SUPABASE_SETUP_SQL}</pre>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(SUPABASE_SETUP_SQL);
                setCopiedSql(true);
                setTimeout(() => setCopiedSql(false), 1800);
              }}
              className="doodle-btn doodle-btn-warm px-2.5 py-1 text-[10px] absolute top-2 right-2"
            >
              <Copy size={11} /> {copiedSql ? 'Copied!' : 'Copy SQL'}
            </button>
          </div>
        </details>

        <div className="pt-2 border-t-2 border-dashed border-[var(--ink-faint)] flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (confirm('Clear all your planner data and start fresh? This cannot be undone unless you exported a JSON backup.')) {
                onResetDemo();
              }
            }}
            className="doodle-btn doodle-btn-secondary px-3 py-1.5 text-xs text-[#c93c3c]"
          >
            <RotateCcw size={13} /> Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
};
