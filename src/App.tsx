import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Cloud, CloudOff, Menu, Plus, X } from 'lucide-react';
import {
  AppState,
  BuiltInTab,
  CloudSyncConfig,
  CustomModule,
  FoodId,
  JournalEntry,
  TaskItem,
  UserProfile,
} from './types';
import { CORE_LOCKED_TABS, createSeedState } from './lib/seed';
import { calcOverallStreak, calcXP, todayKey, uid } from './lib/date';
import {
  deleteProfileState,
  getActiveProfileId,
  loadLocalState,
  loadProfiles,
  loadSyncConfig,
  LocalProfileMeta,
  saveLocalState,
  saveProfiles,
  saveSyncConfig,
  setActiveProfileId,
} from './lib/sync';
import { FoodDoodle } from './components/FoodDoodles';
import { applyCustomColorsToRoot, MODULE_META } from './components/FoodPicker';
import { SkyBanner } from './components/SkyBanner';
import { OverviewView } from './components/OverviewView';
import { CalendarView } from './components/CalendarView';
import { HabitsView } from './components/HabitsView';
import { GoalsView } from './components/GoalsView';
import { JournalView } from './components/JournalView';
import { HealthView } from './components/HealthView';
import { BooksView } from './components/BooksView';
import { BudgetView } from './components/BudgetView';
import { CustomModuleView, HomeView, PhotosVisionView, SelfCareView, TravelView } from './components/LifestyleViews';
import { YearbookView } from './components/YearbookView';
import { SettingsView } from './components/SettingsView';
import { QuickTaskModal } from './components/QuickTaskModal';
import { WidgetView } from './components/WidgetView';
import { OnboardingModal } from './components/OnboardingModal';
import { InstallAppButton } from './components/InstallButton';

type ActiveRoute = BuiltInTab | `custom:${string}`;

function getInitialRoute(): ActiveRoute {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab') as BuiltInTab | null;
  if (tab && MODULE_META.some((m) => m.id === tab)) return tab;
  return 'overview';
}

export default function App() {
  const [profiles, setProfiles] = useState<LocalProfileMeta[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfile] = useState<string>(() => getActiveProfileId(loadProfiles()));
  const [state, setState] = useState<AppState>(() => {
    const list = loadProfiles();
    const pid = getActiveProfileId(list);
    return loadLocalState(pid) || createSeedState();
  });
  const [syncConfig, setSyncConfig] = useState<CloudSyncConfig>(() => loadSyncConfig());
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(getInitialRoute);
  const [widgetMode, setWidgetMode] = useState<boolean>(() => new URLSearchParams(window.location.search).get('widget') === '1');
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskModalDate, setTaskModalDate] = useState<string | undefined>(undefined);

  // Persist locally on every update under the active user profile
  useEffect(() => {
    saveLocalState(activeProfileId, state);
    if (state.profile.name.trim()) {
      setProfiles((prev) => {
        const cur = prev.find((p) => p.id === activeProfileId);
        if (!cur || cur.label === state.profile.name.trim()) return prev;
        const next = prev.map((p) =>
          p.id === activeProfileId ? { ...p, label: state.profile.name.trim() } : p
        );
        saveProfiles(next);
        return next;
      });
    }
  }, [state, activeProfileId]);

  // Apply theme attribute & optional custom colors to document root
  useEffect(() => {
    const theme = state.profile.theme || 'matcha';
    document.documentElement.setAttribute('data-theme', theme);
    applyCustomColorsToRoot(theme, state.profile.customColors);
  }, [state.profile.theme, state.profile.customColors]);

  const handleSwitchProfile = (id: string) => {
    setActiveProfile(id);
    setActiveProfileId(id);
    setState(loadLocalState(id) || createSeedState());
    setActiveRoute('overview');
  };

  const handleCreateProfile = (label: string) => {
    const id = uid('user');
    const nextProfiles = [...profiles, { id, label }];
    setProfiles(nextProfiles);
    saveProfiles(nextProfiles);
    const fresh = createSeedState();
    fresh.profile.name = label;
    fresh.profile.onboardingDone = true;
    saveLocalState(id, fresh);
    setActiveProfile(id);
    setActiveProfileId(id);
    setState(fresh);
    setActiveRoute('overview');
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    deleteProfileState(id);
    const remaining = profiles.filter((p) => p.id !== id);
    setProfiles(remaining);
    saveProfiles(remaining);
    if (activeProfileId === id) {
      const nextId = remaining[0].id;
      setActiveProfile(nextId);
      setActiveProfileId(nextId);
      setState(loadLocalState(nextId) || createSeedState());
    }
  };

  const mutate = (updater: (prev: AppState) => AppState) => {
    setState((prev) => ({ ...updater(prev), updatedAt: Date.now() }));
  };

  const today = todayKey();
  const xpInfo = useMemo(() => calcXP(state), [state]);
  const streak = useMemo(() => calcOverallStreak(state), [state]);

  const todayTasks = state.tasks.filter((t) => t.date === today);
  const doneTodayTasks = todayTasks.filter((t) => t.done).length;
  const doneTodayHabits = state.habits.filter((h) => h.completedDates.includes(today)).length;
  const todayWinsCount = state.littleWinLogs.filter((l) => l.date === today).length;
  const foodsToday = doneTodayTasks + doneTodayHabits + todayWinsCount;

  // Shared handlers
  const handleToggleTask = (id: string) => {
    mutate((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      const nextTasks = prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      if (target && !target.done) {
        const remaining = nextTasks.filter((t) => t.date === target.date && !t.done).length;
        if (remaining === 0) confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      }
      return { ...prev, tasks: nextTasks };
    });
  };

  const handleCreateTask = (task: Omit<TaskItem, 'id' | 'done'>) => {
    mutate((prev) => ({
      ...prev,
      tasks: [{ ...task, id: uid('task'), done: false }, ...prev.tasks],
    }));
  };

  const handleDeleteTask = (id: string) => {
    mutate((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  };

  const handleToggleHabitDate = (habitId: string, dateKey: string) => {
    mutate((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const has = h.completedDates.includes(dateKey);
        return {
          ...h,
          completedDates: has
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey],
        };
      }),
    }));
  };

  const handleLogLittleWin = (winId: string) => {
    const btn = state.littleWinButtons.find((b) => b.id === winId);
    if (!btn) return;
    mutate((prev) => ({
      ...prev,
      littleWinLogs: [
        ...prev.littleWinLogs,
        { id: uid('wl'), winId: btn.id, label: btn.label, food: btn.food, date: todayKey(), xp: btn.xp, timestamp: Date.now() },
      ],
    }));
  };

  const handleUndoLittleWin = () => {
    mutate((prev) => {
      const idx = [...prev.littleWinLogs].reverse().findIndex((l) => l.date === todayKey());
      if (idx === -1) return prev;
      const realIdx = prev.littleWinLogs.length - 1 - idx;
      return {
        ...prev,
        littleWinLogs: prev.littleWinLogs.filter((_, i) => i !== realIdx),
      };
    });
  };

  const handleChangeWater = (delta: number) => {
    const dk = todayKey();
    mutate((prev) => {
      const cur: JournalEntry = prev.journals[dk] || { date: dk, gratitudes: ['', '', ''], note: '', waterGlasses: 0 };
      const next = Math.max(0, (cur.waterGlasses || 0) + delta);
      return { ...prev, journals: { ...prev.journals, [dk]: { ...cur, waterGlasses: next } } };
    });
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    mutate((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const handleToggleBuiltInTab = (tab: BuiltInTab) => {
    if (CORE_LOCKED_TABS.includes(tab)) return;
    mutate((prev) => {
      const has = prev.profile.enabledTabs.includes(tab);
      const next = has
        ? prev.profile.enabledTabs.filter((t) => t !== tab)
        : [...prev.profile.enabledTabs, tab];
      return { ...prev, profile: { ...prev.profile, enabledTabs: next } };
    });
    if (activeRoute === tab && state.profile.enabledTabs.includes(tab)) {
      setActiveRoute('overview');
    }
  };

  const openNewTask = (defaultDate?: string) => {
    setTaskModalDate(defaultDate);
    setTaskModalOpen(true);
  };

  const handleSaveSync = (cfg: CloudSyncConfig) => {
    setSyncConfig(cfg);
    saveSyncConfig(cfg);
  };

  // Widget Mode (compact phone home-screen style view)
  if (widgetMode) {
    return (
      <WidgetView
        state={state}
        onToggleTask={handleToggleTask}
        onLogLittleWin={handleLogLittleWin}
        onChangeWater={handleChangeWater}
        onExitWidget={() => {
          setWidgetMode(false);
          const url = new URL(window.location.href);
          url.searchParams.delete('widget');
          window.history.replaceState({}, '', url.toString());
        }}
      />
    );
  }

  const enabledModules = MODULE_META.filter((m) => state.profile.enabledTabs.includes(m.id));
  const groups: ('Daily' | 'Growth' | 'Life' | 'System')[] = ['Daily', 'Growth', 'Life', 'System'];

  const renderSidebarNav = (onSelect?: () => void) => (
    <div className="space-y-4">
      {groups.map((grp) => {
        const items = enabledModules.filter((m) => m.group === grp);
        if (items.length === 0) return null;
        return (
          <div key={grp} className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-faint)]">
              {grp}
            </div>
            {items.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveRoute(item.id);
                    onSelect?.();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl border-2 text-left transition cursor-pointer ${
                    active
                      ? 'border-[var(--ink)] bg-[var(--accent-soft)] shadow-[2px_3px_0_var(--shadow)] font-bold'
                      : 'border-transparent hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <FoodDoodle food={item.food} size={24} className="shrink-0" />
                  <span className="font-display text-sm truncate">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        );
      })}

      {/* Custom Modules */}
      {state.customModules.length > 0 && (
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-faint)]">
            My Custom Tabs
          </div>
          {state.customModules.map((cm) => {
            const key: ActiveRoute = `custom:${cm.id}`;
            const active = activeRoute === key;
            return (
              <button
                key={cm.id}
                type="button"
                onClick={() => {
                  setActiveRoute(key);
                  onSelect?.();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl border-2 text-left transition cursor-pointer ${
                  active
                    ? 'border-[var(--ink)] bg-[var(--accent-3-soft)] shadow-[2px_3px_0_var(--shadow)] font-bold'
                    : 'border-transparent hover:bg-[var(--surface-2)]'
                }`}
              >
                <FoodDoodle food={cm.food} size={24} className="shrink-0" />
                <span className="font-display text-sm truncate">{cm.title}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    if (activeRoute.startsWith('custom:')) {
      const id = activeRoute.replace('custom:', '');
      const mod = state.customModules.find((m) => m.id === id);
      if (!mod) return null;
      return (
        <CustomModuleView
          mod={mod}
          onToggleItem={(itemId) =>
            mutate((prev) => ({
              ...prev,
              customModules: prev.customModules.map((m) =>
                m.id === id
                  ? { ...m, items: m.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) }
                  : m
              ),
            }))
          }
          onAddItem={(text) =>
            mutate((prev) => ({
              ...prev,
              customModules: prev.customModules.map((m) =>
                m.id === id
                  ? { ...m, items: [{ id: uid('cmi'), text, done: false, date: todayKey() }, ...m.items] }
                  : m
              ),
            }))
          }
          onDeleteItem={(itemId) =>
            mutate((prev) => ({
              ...prev,
              customModules: prev.customModules.map((m) =>
                m.id === id ? { ...m, items: m.items.filter((i) => i.id !== itemId) } : m
              ),
            }))
          }
          onBumpCount={(delta) =>
            mutate((prev) => ({
              ...prev,
              customModules: prev.customModules.map((m) =>
                m.id === id ? { ...m, count: Math.max(0, m.count + delta) } : m
              ),
            }))
          }
          onDeleteModule={() => {
            mutate((prev) => ({
              ...prev,
              customModules: prev.customModules.filter((m) => m.id !== id),
            }));
            setActiveRoute('overview');
          }}
        />
      );
    }

    switch (activeRoute) {
      case 'overview':
        return (
          <OverviewView
            state={state}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onToggleHabitToday={(id) => handleToggleHabitDate(id, today)}
            onLogLittleWin={handleLogLittleWin}
            onUndoLittleWin={handleUndoLittleWin}
            onAddLittleWinButton={(label, food) =>
              mutate((prev) => ({
                ...prev,
                littleWinButtons: [...prev.littleWinButtons, { id: uid('wb'), label, food, xp: 8 }],
              }))
            }
            onChangeWater={handleChangeWater}
            onOpenNewTask={() => openNewTask(today)}
            onNavigate={(tab) => setActiveRoute(tab)}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            tasks={state.tasks}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onOpenNewTask={openNewTask}
          />
        );
      case 'habits':
        return (
          <HabitsView
            habits={state.habits}
            onToggleHabitDate={handleToggleHabitDate}
            onAddHabit={(h) => mutate((prev) => ({ ...prev, habits: [...prev.habits, { ...h, id: uid('h'), completedDates: [] }] }))}
            onDeleteHabit={(id) => mutate((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }))}
          />
        );
      case 'goals':
        return (
          <GoalsView
            goals={state.goals}
            bingo={state.bingo}
            onUpdateGoalProgress={(id, delta) =>
              mutate((prev) => ({
                ...prev,
                goals: prev.goals.map((g) => (g.id === id ? { ...g, current: Math.max(0, g.current + delta) } : g)),
              }))
            }
            onAddGoal={(g) => mutate((prev) => ({ ...prev, goals: [...prev.goals, { ...g, id: uid('g') }] }))}
            onDeleteGoal={(id) => mutate((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }))}
            onToggleBingo={(id) =>
              mutate((prev) => ({
                ...prev,
                bingo: prev.bingo.map((b) =>
                  b.id === id ? { ...b, done: !b.done, completedDate: !b.done ? today : undefined } : b
                ),
              }))
            }
            onUpdateBingoText={(id, text) =>
              mutate((prev) => ({ ...prev, bingo: prev.bingo.map((b) => (b.id === id ? { ...b, text } : b)) }))
            }
            onAddBingoTile={(text, food) =>
              mutate((prev) => ({
                ...prev,
                bingo: [...prev.bingo, { id: uid('b'), text, food, done: false }],
              }))
            }
            onDeleteBingoTile={(id) =>
              mutate((prev) => ({
                ...prev,
                bingo: prev.bingo.filter((b) => b.id !== id),
              }))
            }
          />
        );
      case 'journal':
        return (
          <JournalView
            state={state}
            onSaveJournal={(dk, entry) => mutate((prev) => ({ ...prev, journals: { ...prev.journals, [dk]: entry } }))}
          />
        );
      case 'health':
        return (
          <HealthView
            state={state}
            onChangeWater={handleChangeWater}
            onUpdateSleep={(hours) => {
              const dk = todayKey();
              mutate((prev) => {
                const cur = prev.journals[dk] || { date: dk, gratitudes: ['', '', ''], note: '' };
                return { ...prev, journals: { ...prev.journals, [dk]: { ...cur, sleepHours: hours } } };
              });
            }}
            onUpdateEnergy={(energy) => {
              const dk = todayKey();
              mutate((prev) => {
                const cur = prev.journals[dk] || { date: dk, gratitudes: ['', '', ''], note: '' };
                return { ...prev, journals: { ...prev.journals, [dk]: { ...cur, energy } } };
              });
            }}
            onAddWorkout={(w) => mutate((prev) => ({ ...prev, workouts: [{ ...w, id: uid('wo') }, ...prev.workouts] }))}
            onDeleteWorkout={(id) => mutate((prev) => ({ ...prev, workouts: prev.workouts.filter((w) => w.id !== id) }))}
            onAddMeal={(m) => mutate((prev) => ({ ...prev, meals: [{ ...m, id: uid('m') }, ...prev.meals] }))}
            onDeleteMeal={(id) => mutate((prev) => ({ ...prev, meals: prev.meals.filter((m) => m.id !== id) }))}
          />
        );
      case 'books':
        return (
          <BooksView
            books={state.books}
            onAddBook={(b) => mutate((prev) => ({ ...prev, books: [...prev.books, { ...b, id: uid('bk') }] }))}
            onUpdateBook={(id, patch) => mutate((prev) => ({ ...prev, books: prev.books.map((b) => (b.id === id ? { ...b, ...patch } : b)) }))}
            onDeleteBook={(id) => mutate((prev) => ({ ...prev, books: prev.books.filter((b) => b.id !== id) }))}
          />
        );
      case 'budget':
        return (
          <BudgetView
            currency={state.profile.currency}
            expenses={state.expenses}
            jars={state.savingsJars}
            onAddExpense={(e) => mutate((prev) => ({ ...prev, expenses: [{ ...e, id: uid('ex') }, ...prev.expenses] }))}
            onDeleteExpense={(id) => mutate((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }))}
            onAddJar={(j) => mutate((prev) => ({ ...prev, savingsJars: [...prev.savingsJars, { ...j, id: uid('jar') }] }))}
            onAdjustJar={(id, delta) =>
              mutate((prev) => ({
                ...prev,
                savingsJars: prev.savingsJars.map((j) => (j.id === id ? { ...j, saved: Math.max(0, j.saved + delta) } : j)),
              }))
            }
            onDeleteJar={(id) => mutate((prev) => ({ ...prev, savingsJars: prev.savingsJars.filter((j) => j.id !== id) }))}
          />
        );
      case 'selfcare':
        return (
          <SelfCareView
            rituals={state.selfCare}
            onToggleToday={(id) =>
              mutate((prev) => ({
                ...prev,
                selfCare: prev.selfCare.map((r) => {
                  if (r.id !== id) return r;
                  const has = r.completedDates.includes(today);
                  return {
                    ...r,
                    completedDates: has ? r.completedDates.filter((d) => d !== today) : [...r.completedDates, today],
                  };
                }),
              }))
            }
            onAdd={(r) => mutate((prev) => ({ ...prev, selfCare: [...prev.selfCare, { ...r, id: uid('sc'), completedDates: [] }] }))}
            onDelete={(id) => mutate((prev) => ({ ...prev, selfCare: prev.selfCare.filter((r) => r.id !== id) }))}
          />
        );
      case 'photos':
        return (
          <PhotosVisionView
            photos={state.photos}
            vision={state.vision}
            onAddPhoto={(p) => mutate((prev) => ({ ...prev, photos: [{ ...p, id: uid('ph') }, ...prev.photos] }))}
            onToggleFavorite={(id) =>
              mutate((prev) => ({ ...prev, photos: prev.photos.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)) }))
            }
            onDeletePhoto={(id) => mutate((prev) => ({ ...prev, photos: prev.photos.filter((p) => p.id !== id) }))}
            onAddVision={(v) => mutate((prev) => ({ ...prev, vision: [...prev.vision, { ...v, id: uid('vis') }] }))}
            onDeleteVision={(id) => mutate((prev) => ({ ...prev, vision: prev.vision.filter((v) => v.id !== id) }))}
          />
        );
      case 'home':
        return (
          <HomeView
            chores={state.chores}
            onToggle={(id) => mutate((prev) => ({ ...prev, chores: prev.chores.map((c) => (c.id === id ? { ...c, done: !c.done } : c)) }))}
            onAdd={(c) => mutate((prev) => ({ ...prev, chores: [...prev.chores, { ...c, id: uid('ch'), done: false }] }))}
            onDelete={(id) => mutate((prev) => ({ ...prev, chores: prev.chores.filter((c) => c.id !== id) }))}
          />
        );
      case 'travel':
        return (
          <TravelView
            trips={state.trips}
            onAddTrip={(t) => mutate((prev) => ({ ...prev, trips: [...prev.trips, { ...t, id: uid('tr'), packing: [] }] }))}
            onTogglePack={(tripId, itemId) =>
              mutate((prev) => ({
                ...prev,
                trips: prev.trips.map((tr) =>
                  tr.id === tripId
                    ? { ...tr, packing: tr.packing.map((p) => (p.id === itemId ? { ...p, packed: !p.packed } : p)) }
                    : tr
                ),
              }))
            }
            onAddPackItem={(tripId, label) =>
              mutate((prev) => ({
                ...prev,
                trips: prev.trips.map((tr) =>
                  tr.id === tripId ? { ...tr, packing: [...tr.packing, { id: uid('pk'), label, packed: false }] } : tr
                ),
              }))
            }
            onDeleteTrip={(id) => mutate((prev) => ({ ...prev, trips: prev.trips.filter((t) => t.id !== id) }))}
          />
        );
      case 'yearbook':
        return <YearbookView state={state} />;
      case 'settings':
        return (
          <SettingsView
            state={state}
            profiles={profiles}
            activeProfileId={activeProfileId}
            onSwitchProfile={handleSwitchProfile}
            onCreateProfile={handleCreateProfile}
            onDeleteProfile={handleDeleteProfile}
            syncConfig={syncConfig}
            onUpdateProfile={handleUpdateProfile}
            onToggleTab={handleToggleBuiltInTab}
            onAddCustomModule={(mod: Omit<CustomModule, 'id' | 'items' | 'count'>) => {
              const id = uid('cm');
              mutate((prev) => ({
                ...prev,
                customModules: [...prev.customModules, { ...mod, id, count: 0, items: [] }],
              }));
              setActiveRoute(`custom:${id}`);
            }}
            onSaveSyncConfig={handleSaveSync}
            onReplaceState={(next) => setState(next)}
            onResetDemo={() => setState({ ...createSeedState(), profile: { ...state.profile, onboardingDone: true } })}
            onOpenWidgetMode={() => {
              setWidgetMode(true);
              const url = new URL(window.location.href);
              url.searchParams.set('widget', '1');
              window.history.replaceState({}, '', url.toString());
            }}
          />
        );
      default:
        return null;
    }
  };

  const mobileQuickTabs: { id: BuiltInTab; label: string; food: FoodId }[] = [
    { id: 'overview', label: 'Today', food: 'onigiri' },
    { id: 'calendar', label: 'Cal', food: 'croissant' },
    { id: 'habits', label: 'Habits', food: 'ramen' },
    { id: 'goals', label: 'Goals', food: 'cupcake' },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 sticky top-0 h-screen p-4">
        <div className="doodle-card flex flex-col h-full p-3.5 overflow-hidden">
          <div className="flex items-center gap-2.5 px-2 pb-3 mb-3 border-b-2 border-dashed border-[var(--ink-faint)]">
            <FoodDoodle food="onigiri" size={38} className="animate-wiggle shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-xl font-bold truncate leading-none">
                {state.profile.plannerTitle}
              </div>
              <div className="text-[11px] font-bold text-[var(--ink-soft)] mt-0.5">
                Everyday Doodle OS
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-1">{renderSidebarNav()}</div>

          <button
            type="button"
            onClick={() => openNewTask(today)}
            className="doodle-btn doodle-btn-primary w-full py-2.5 text-sm mt-3"
          >
            <Plus size={16} /> New Task
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-3 sm:p-5 lg:p-6 pb-24 lg:pb-8 max-w-6xl w-full mx-auto space-y-5">
        {/* Mobile Top Bar */}
        <div className="flex lg:hidden items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileDrawer(true)}
            className="doodle-btn doodle-btn-secondary w-10 h-10 p-0"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-1.5">
            <FoodDoodle food="onigiri" size={28} />
            <span className="font-display text-lg font-bold">{state.profile.plannerTitle}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <InstallAppButton compact />
            <button
              type="button"
              onClick={() => setActiveRoute('settings')}
              className="doodle-btn doodle-btn-secondary px-2.5 h-10 text-xs"
              title="Sync & settings"
            >
              {syncConfig.userEmail ? <Cloud size={15} className="text-[var(--accent-deep)]" /> : <CloudOff size={15} />}
            </button>
          </div>
        </div>

        {/* Desktop utility strip */}
        <div className="hidden lg:flex items-center justify-between">
          <span className="doodle-pill bg-[var(--surface)]">
            {syncConfig.userEmail ? (
              <>
                <Cloud size={13} className="text-[var(--accent-deep)]" /> Cloud Sync Connected
              </>
            ) : (
              <>
                <CloudOff size={13} className="text-[var(--ink-faint)]" /> Saved locally · Connect sync in Settings
              </>
            )}
          </span>
          <div className="flex items-center gap-2">
            <InstallAppButton compact />
            <button
              type="button"
              onClick={() => setWidgetMode(true)}
              className="doodle-btn doodle-btn-secondary px-3 py-1 text-xs"
            >
              Widget View
            </button>
            <button
              type="button"
              onClick={() => openNewTask(today)}
              className="doodle-btn doodle-btn-primary px-3.5 py-1 text-xs"
            >
              <Plus size={14} /> New Task
            </button>
          </div>
        </div>

        {/* Time-of-day animated doodle Sky Banner (shown on Overview) */}
        {activeRoute === 'overview' && (
          <SkyBanner
            name={state.profile.name}
            skyPref={state.profile.skyTime}
            onChangeSky={(skyTime) => handleUpdateProfile({ skyTime })}
            doneToday={doneTodayTasks + doneTodayHabits}
            totalToday={todayTasks.length + state.habits.length}
            streak={streak}
            xp={xpInfo.xp}
            level={xpInfo.level}
            chefTitle={xpInfo.chefTitle}
            foodsToday={foodsToday}
          />
        )}

        {/* Active View */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRoute}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pt-2 pb-safe">
        <div className="doodle-card-sm bg-[var(--surface)]/95 backdrop-blur-sm px-2 py-1.5 flex items-center justify-around">
          {mobileQuickTabs.map((t) => {
            const active = activeRoute === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveRoute(t.id)}
                className={`flex flex-col items-center px-3 py-1 rounded-xl transition cursor-pointer ${
                  active ? 'bg-[var(--accent-soft)] font-bold' : 'opacity-75'
                }`}
              >
                <FoodDoodle food={t.food} size={24} />
                <span className="font-display text-[10px] leading-tight mt-0.5">{t.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => openNewTask(today)}
            className="doodle-btn doodle-btn-primary w-11 h-11 p-0 -mt-5"
            aria-label="New task"
          >
            <Plus size={20} />
          </button>
        </div>
      </nav>

      {/* Mobile Slide-out Drawer */}
      <AnimatePresence>
        {mobileDrawer && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden flex bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileDrawer(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="w-72 h-full bg-[var(--surface)] border-r-[3px] border-[var(--ink)] p-4 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-dashed border-[var(--ink-faint)]">
                <div className="flex items-center gap-2">
                  <FoodDoodle food="onigiri" size={32} />
                  <span className="font-display text-lg font-bold">{state.profile.plannerTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawer(false)}
                  className="w-8 h-8 rounded-full border-2 border-[var(--ink)] flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              {renderSidebarNav(() => setMobileDrawer(false))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Task Modal */}
      <QuickTaskModal
        open={taskModalOpen}
        defaultDate={taskModalDate}
        onClose={() => setTaskModalOpen(false)}
        onCreate={handleCreateTask}
      />

      {/* First-Time Onboarding */}
      {!state.profile.onboardingDone && (
        <OnboardingModal profile={state.profile} onComplete={handleUpdateProfile} />
      )}
    </div>
  );
}
