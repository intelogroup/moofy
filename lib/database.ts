import { supabase } from './supabase';
import type { 
  BowelMovement, 
  BowelMovementInsert, 
  BowelMovementUpdate,
  UserPreferences,
  UserPreferencesInsert,
  UserPreferencesUpdate
} from '@/types/bowel-movement';

// Input validation helpers
const validateUserId = (userId: string): string => {
  if (!userId?.trim() || userId.length > 100) {
    throw new Error('Invalid user ID');
  }
  return userId.trim();
};

const validateLimit = (limit?: number): number | undefined => {
  if (limit !== undefined && (limit < 1 || limit > 1000)) {
    throw new Error('Limit must be between 1 and 1000');
  }
  return limit;
};

const validateDateString = (date: string, fieldName: string): string => {
  if (!date?.trim() || date.length > 50) {
    throw new Error(`Invalid ${fieldName}`);
  }
  const parsedDate = new Date(date.trim());
  if (isNaN(parsedDate.getTime())) {
    throw new Error(`Invalid ${fieldName} format`);
  }
  return date.trim();
};

export class DatabaseService {
  // Bowel Movement Operations
  static async getBowelMovements(userId: string, limit?: number) {
    const validUserId = validateUserId(userId);
    const validLimit = validateLimit(limit);

    const query = supabase
      .from('bowel_movements')
      .select('*')
      .eq('user_id', validUserId)
      .order('logged_at', { ascending: false });

    if (validLimit) {
      query.limit(validLimit);
    }

    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching bowel movements:', error);
      throw new Error(`Failed to fetch bowel movements: ${error.message}`);
    }

    return data as BowelMovement[];
  }

  static async getBowelMovementsByDateRange(
    userId: string, 
    startDate: string, 
    endDate: string
  ) {
    const validUserId = validateUserId(userId);
    const validStartDate = validateDateString(startDate, 'start date');
    const validEndDate = validateDateString(endDate, 'end date');

    const { data, error } = await supabase
      .from('bowel_movements')
      .select('*')
      .eq('user_id', validUserId)
      .gte('logged_at', validStartDate)
      .lte('logged_at', validEndDate)
      .order('logged_at', { ascending: false });

    if (error) {
      console.error('Error fetching bowel movements by date range:', error);
      throw new Error(`Failed to fetch bowel movements: ${error.message}`);
    }

    return data as BowelMovement[];
  }

  static async createBowelMovement(movement: BowelMovementInsert) {
    // Validate required fields
    if (!movement || typeof movement !== 'object') {
      throw new Error('Invalid movement data');
    }
    
    const validUserId = validateUserId(movement.user_id);
    
    // Validate optional fields
    if (movement.strain_level !== undefined && (movement.strain_level < 1 || movement.strain_level > 5)) {
      throw new Error('Strain level must be between 1 and 5');
    }
    
    if (movement.bristol_type !== undefined && (movement.bristol_type < 1 || movement.bristol_type > 7)) {
      throw new Error('Bristol type must be between 1 and 7');
    }
    
    if (movement.duration_minutes !== undefined && movement.duration_minutes < 0) {
      throw new Error('Duration must be positive');
    }
    
    if (movement.notes && movement.notes.length > 1000) {
      throw new Error('Notes must be less than 1000 characters');
    }

    const validatedMovement = {
      ...movement,
      user_id: validUserId,
      notes: movement.notes?.trim() || null
    };

    const { data, error } = await supabase
      .from('bowel_movements')
      .insert(validatedMovement)
      .select()
      .single();

    if (error) {
      console.error('Error creating bowel movement:', error);
      throw new Error(`Failed to create bowel movement: ${error.message}`);
    }

    return data as BowelMovement;
  }

  static async updateBowelMovement(id: string, updates: BowelMovementUpdate) {
    if (!id?.trim() || id.length > 100) {
      throw new Error('Invalid movement ID');
    }
    
    if (!updates || typeof updates !== 'object') {
      throw new Error('Invalid update data');
    }
    
    // Validate optional fields
    if (updates.strain_level !== undefined && (updates.strain_level < 1 || updates.strain_level > 5)) {
      throw new Error('Strain level must be between 1 and 5');
    }
    
    if (updates.bristol_type !== undefined && (updates.bristol_type < 1 || updates.bristol_type > 7)) {
      throw new Error('Bristol type must be between 1 and 7');
    }
    
    if (updates.duration_minutes !== undefined && updates.duration_minutes < 0) {
      throw new Error('Duration must be positive');
    }
    
    if (updates.notes && updates.notes.length > 1000) {
      throw new Error('Notes must be less than 1000 characters');
    }

    const validatedUpdates = {
      ...updates,
      notes: updates.notes?.trim() || null
    };

    const { data, error } = await supabase
      .from('bowel_movements')
      .update(validatedUpdates)
      .eq('id', id.trim())
      .select()
      .single();

    if (error) {
      console.error('Error updating bowel movement:', error);
      throw new Error(`Failed to update bowel movement: ${error.message}`);
    }

    return data as BowelMovement;
  }

  static async deleteBowelMovement(id: string) {
    const { error } = await supabase
      .from('bowel_movements')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting bowel movement:', error);
      throw new Error(`Failed to delete bowel movement: ${error.message}`);
    }

    return true;
  }

  // Analytics Operations
  static async getBowelMovementStats(userId: string, days: number = 30) {
    const validUserId = validateUserId(userId);
    
    if (days < 1 || days > 365) {
      throw new Error('Days must be between 1 and 365');
    }
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const { data, error } = await supabase
      .from('bowel_movements')
      .select('*')
      .eq('user_id', validUserId)
      .gte('logged_at', startDate.toISOString())
      .order('logged_at', { ascending: false });

    if (error) {
      console.error('Error fetching bowel movement stats:', error);
      throw new Error(`Failed to fetch stats: ${error.message}`);
    }

    return data as BowelMovement[];
  }

  // User Preferences Operations
  static async getUserPreferences(userId: string) {
    const validUserId = validateUserId(userId);
    
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', validUserId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error fetching user preferences:', error);
      throw new Error(`Failed to fetch preferences: ${error.message}`);
    }

    return data as UserPreferences | null;
  }

  static async createUserPreferences(userId: string, preferences: Partial<UserPreferencesInsert> = {}) {
    const validUserId = validateUserId(userId);
    
    if (preferences && typeof preferences !== 'object') {
      throw new Error('Invalid preferences data');
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .insert({
        user_id: validUserId,
        ...preferences
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating user preferences:', error);
      throw new Error(`Failed to create preferences: ${error.message}`);
    }

    return data as UserPreferences;
  }

  static async updateUserPreferences(userId: string, preferences: UserPreferencesUpdate) {
    const validUserId = validateUserId(userId);
    
    if (!preferences || typeof preferences !== 'object') {
      throw new Error('Invalid preferences data');
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .update(preferences)
      .eq('user_id', validUserId)
      .select()
      .single();

    if (error) {
      console.error('Error updating user preferences:', error);
      throw new Error(`Failed to update preferences: ${error.message}`);
    }

    return data as UserPreferences;
  }

  // Real-time subscriptions
  static subscribeToBowelMovements(
    userId: string, 
    callback: (payload: any) => void
  ) {
    const validUserId = validateUserId(userId);
    
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }

    return supabase
      .channel('bowel_movements_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bowel_movements',
          filter: `user_id=eq.${validUserId}`
        },
        callback
      )
      .subscribe();
  }

  // Database health check
  static async healthCheck() {
    try {
      const { error } = await supabase
        .from('bowel_movements')
        .select('id')
        .limit(1);

      if (error) {
        console.error('Database health check failed:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Database health check error:', error);
      return false;
    }
  }
}

// Export convenience functions
export const db = DatabaseService;