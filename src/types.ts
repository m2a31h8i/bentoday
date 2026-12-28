export type FoodId =
  | 'onigiri'
  | 'ramen'
  | 'boba'
  | 'croissant'
  | 'pancake'
  | 'shortcake'
  | 'dumpling'
  | 'donut'
  | 'sushi'
  | 'taco'
  | 'matcha'
  | 'toast'
  | 'egg'
  | 'apple'
  | 'cookie'
  | 'pizza'
  | 'icecream'
  | 'cupcake';

export type ThemeId =
  | 'matcha'
  | 'strawberry'
  | 'honey'
  | 'blueberry'
  | 'lavender'
  | 'mint'
  | 'peach'
  | 'midnight'
  | 'custom';

export interface CustomThemeColors {
  bg: string;
  surface: string;
  ink: string;
  accent: string;
  accent2: string;
  accent3: string;
}
export type SkyTime = 'auto' | 'sunrise' | 'day' | 'golden' | 'night';

export type BuiltInTab =
  | 'overview'
  | 'calendar'
  | 'habits'
  | 'goals'
  | 'journal'
  | 'health'
  | 'books'
  | 'budget'
  | 'selfcare'
  | 'photos'
  | 'home'
  | 'travel'
  | 'yearbook'
  | 'settings';

export type MoodId = 'joy' | 'happy' | 'calm' | 'meh' | 'tired' | 'spicy';

export interface TaskItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  durationMin?: number;
  category: string;
  priority: 'low' | 'medium' | 'high';
  done: boolean;
  food: FoodId;
  xp: number;
  notes?: string;
}

export interface HabitItem {
  id: string;
  title: string;
  food: FoodId;
  color: string;
  targetPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD[]
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Anytime';
}

export interface LittleWinButton {
  id: string;
  label: string;
  food: FoodId;
  xp: number;
}

export interface LittleWinLog {
  id: string;
  winId: string;
  label: string;
  food: FoodId;
  date: string; // YYYY-MM-DD
  xp: number;
  timestamp: number;
}

export interface GoalItem {
  id: string;
  title: string;
  category: 'Personal' | 'Health' | 'Career' | 'Money' | 'Relationships' | 'Creative';
  current: number;
  target: number;
  unit: string;
  food: FoodId;
}

export interface BingoTile {
  id: string;
  text: string;
  food: FoodId;
  done: boolean;
  completedDate?: string;
}

export interface JournalEntry {
  date: string; // YYYY-MM-DD
  mood?: MoodId;
  energy?: number; // 1-10
  sleepHours?: number;
  waterGlasses?: number;
  prompt?: string;
  gratitudes: [string, string, string];
  note: string;
}

export interface WorkoutLog {
  id: string;
  date: string;
  activity: string;
  minutes: number;
  food: FoodId;
}

export interface MealLog {
  id: string;
  date: string;
  slot: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
  title: string;
  food: FoodId;
  note?: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  pagesRead: number;
  totalPages: number;
  color: string;
  status: 'reading' | 'finished' | 'wishlist';
  rating?: number;
  notes: string;
  finishedDate?: string;
}

export interface ExpenseItem {
  id: string;
  date: string;
  title: string;
  amount: number;
  category: 'Food' | 'Home' | 'Fun' | 'Study/Work' | 'Transport' | 'Health' | 'Other';
  type: 'expense' | 'income';
}

export interface SavingsJar {
  id: string;
  name: string;
  saved: number;
  target: number;
  food: FoodId;
  color: string;
}

export interface SelfCareRitual {
  id: string;
  title: string;
  food: FoodId;
  minutes: number;
  completedDates: string[];
}

export interface PhotoMemory {
  id: string;
  date: string;
  caption: string;
  dataUrl: string;
  favorite: boolean;
  food: FoodId;
}

export interface VisionCard {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  food: FoodId;
  color: string;
  dataUrl?: string;
}

export interface HomeChore {
  id: string;
  room: 'Kitchen' | 'Bedroom' | 'Living Room' | 'Bathroom' | 'Desk';
  title: string;
  done: boolean;
  food: FoodId;
}

export interface PackingItem {
  id: string;
  label: string;
  packed: boolean;
}

export interface TravelTrip {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  food: FoodId;
  notes: string;
  packing: PackingItem[];
}

export interface CustomModuleEntry {
  id: string;
  text: string;
  done: boolean;
  date: string;
}

export interface CustomModule {
  id: string;
  title: string;
  description: string;
  food: FoodId;
  mode: 'checklist' | 'counter';
  count: number;
  target: number;
  unit: string;
  items: CustomModuleEntry[];
}

export interface UserProfile {
  name: string;
  plannerTitle: string;
  currency: string;
  theme: ThemeId;
  customColors?: CustomThemeColors;
  skyTime: SkyTime;
  waterGoal: number;
  workoutTargetMin: number;
  onboardingDone: boolean;
  enabledTabs: BuiltInTab[];
}

export interface CloudSyncConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  userEmail?: string;
  lastSyncedAt?: string;
}

export interface AppState {
  profile: UserProfile;
  tasks: TaskItem[];
  habits: HabitItem[];
  littleWinButtons: LittleWinButton[];
  littleWinLogs: LittleWinLog[];
  goals: GoalItem[];
  bingo: BingoTile[];
  journals: Record<string, JournalEntry>;
  workouts: WorkoutLog[];
  meals: MealLog[];
  books: BookItem[];
  expenses: ExpenseItem[];
  savingsJars: SavingsJar[];
  selfCare: SelfCareRitual[];
  photos: PhotoMemory[];
  vision: VisionCard[];
  chores: HomeChore[];
  trips: TravelTrip[];
  customModules: CustomModule[];
  updatedAt: number;
}
