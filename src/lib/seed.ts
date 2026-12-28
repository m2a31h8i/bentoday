import { AppState, BuiltInTab } from '../types';

export const ALL_BUILT_IN_TABS: BuiltInTab[] = [
  'overview',
  'calendar',
  'habits',
  'goals',
  'journal',
  'health',
  'books',
  'budget',
  'selfcare',
  'photos',
  'home',
  'travel',
  'yearbook',
  'settings',
];

export const CORE_LOCKED_TABS: BuiltInTab[] = ['overview', 'settings'];

export function createSeedState(): AppState {
  return {
    profile: {
      name: '',
      plannerTitle: 'BentoDay',
      year: new Date().getFullYear(),
      currency: '₹',
      theme: 'matcha',
      skyTime: 'auto',
      waterGoal: 8,
      workoutTargetMin: 150,
      onboardingDone: false,
      enabledTabs: [...ALL_BUILT_IN_TABS],
    },
    tasks: [],
    habits: [],
    littleWinButtons: [],
    littleWinLogs: [],
    goals: [],
    bingo: [],
    journals: {},
    workouts: [],
    meals: [],
    books: [],
    expenses: [],
    savingsJars: [],
    selfCare: [],
    photos: [],
    vision: [],
    chores: [],
    trips: [],
    customModules: [],
    updatedAt: Date.now(),
  };
}
