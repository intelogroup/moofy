export interface BowelMovement {
  id: string;
  user_id: string;
  created_at: string;
  logged_at: string;
  success: boolean;
  strain_level?: number; // 1-5 scale
  bristol_type?: number; // 1-7 Bristol stool chart
  duration_minutes?: number;
  notes?: string;
  updated_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  daily_reminder_enabled: boolean;
  daily_reminder_time: string;
  show_bristol_chart: boolean;
  show_strain_level: boolean;
  show_duration: boolean;
  require_auth_for_view: boolean;
}

export interface CreateBowelMovementInput {
  logged_at?: string;
  success: boolean;
  strain_level?: number;
  bristol_type?: number;
  duration_minutes?: number;
  notes?: string;
}

export interface UpdateBowelMovementInput {
  logged_at?: string;
  success?: boolean;
  strain_level?: number;
  bristol_type?: number;
  duration_minutes?: number;
  notes?: string;
}

// Database operation types
export type BowelMovementInsert = Omit<BowelMovement, 'id' | 'created_at' | 'updated_at'> & {
  user_id: string;
};

export type BowelMovementUpdate = Partial<Omit<BowelMovement, 'id' | 'user_id' | 'created_at' | 'updated_at'>>;

export type UserPreferencesInsert = Omit<UserPreferences, 'id' | 'created_at' | 'updated_at'>;
export type UserPreferencesUpdate = Partial<Omit<UserPreferences, 'id' | 'user_id' | 'created_at' | 'updated_at'>>;

export interface DailyStats {
  date: string;
  count: number;
  movements: BowelMovement[];
}

export interface WeeklyStats {
  weekStart: string;
  totalCount: number;
  averagePerDay: number;
  consistencyScore: number;
  dailyStats: DailyStats[];
}

export interface AnalyticsData {
  totalMovements: number;
  averagePerDay: number;
  currentStreak: number;
  longestStreak: number;
  consistencyScore: number;
  strainDistribution: { level: number; count: number; percentage: number }[];
  bristolDistribution: { type: number; count: number; percentage: number }[];
  timeOfDayDistribution: { hour: number; count: number }[];
  weeklyPattern: { dayOfWeek: number; averageCount: number }[];
}

export interface HealthInsight {
  id: string;
  type: 'tip' | 'warning' | 'success' | 'info';
  title: string;
  message: string;
  priority: number;
}

// Bristol Stool Chart types
export const BRISTOL_TYPES = [
  { type: 1, name: 'Type 1', description: 'Separate hard lumps, like nuts' },
  { type: 2, name: 'Type 2', description: 'Sausage-shaped but lumpy' },
  { type: 3, name: 'Type 3', description: 'Like a sausage but with cracks' },
  { type: 4, name: 'Type 4', description: 'Like a sausage, smooth and soft' },
  { type: 5, name: 'Type 5', description: 'Soft blobs with clear-cut edges' },
  { type: 6, name: 'Type 6', description: 'Fluffy pieces with ragged edges' },
  { type: 7, name: 'Type 7', description: 'Watery, no solid pieces' },
] as const;

// Strain levels
export const STRAIN_LEVELS = [
  { level: 1, name: 'Very Easy', emoji: '😌', color: '#10B981' },
  { level: 2, name: 'Easy', emoji: '🙂', color: '#84CC16' },
  { level: 3, name: 'Moderate', emoji: '😐', color: '#F59E0B' },
  { level: 4, name: 'Difficult', emoji: '😤', color: '#F97316' },
  { level: 5, name: 'Very Difficult', emoji: '😰', color: '#EF4444' },
] as const;

export type BristolType = typeof BRISTOL_TYPES[number];
export type StrainLevel = typeof STRAIN_LEVELS[number];

// Re-export for backward compatibility
export type { CreateBowelMovementInput as BowelMovementCreate };
export type { UpdateBowelMovementInput as BowelMovementUpdateInput };