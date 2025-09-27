import { supabase } from '@/lib/supabase';
import type { 
  BowelMovement, 
  CreateBowelMovementInput, 
  UpdateBowelMovementInput,
  UserPreferences 
} from '@/types/bowel-movement';

export class BowelMovementService {
  // Bowel Movement CRUD operations
  static async createMovement(input: CreateBowelMovementInput): Promise<BowelMovement> {
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to create a bowel movement');
    }
    
    const { data, error } = await supabase
      .from('bowel_movements')
      .insert({
        ...input,
        user_id: user.id, // Add the user_id from the authenticated user
        logged_at: input.logged_at || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating bowel movement:', error);
      throw new Error(error.message);
    }

    return data;
  }

  static async getMovements(
    limit?: number,
    offset?: number,
    startDate?: string,
    endDate?: string
  ): Promise<BowelMovement[]> {
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to get bowel movements');
    }
    
    let query = supabase
      .from('bowel_movements')
      .select('*')
      .eq('user_id', user.id) // Only get the current user's movements
      .order('logged_at', { ascending: false });

    if (startDate && startDate.trim() && startDate.length <= 100) {
      query = query.gte('logged_at', startDate.trim());
    }

    if (endDate && endDate.trim() && endDate.length <= 100) {
      query = query.lte('logged_at', endDate.trim());
    }

    if (limit && limit > 0 && limit <= 1000) {
      query = query.limit(limit);
    }

    if (offset && offset >= 0) {
      query = query.range(offset, offset + (limit || 50) - 1);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching bowel movements:', error);
      throw new Error(error.message);
    }

    return data || [];
  }

  static async getMovementById(id: string): Promise<BowelMovement | null> {
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to get a bowel movement');
    }
    
    const { data, error } = await supabase
      .from('bowel_movements')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id) // Only get the current user's movement
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // Not found
      }
      console.error('Error fetching bowel movement:', error);
      throw new Error(error.message);
    }

    return data;
  }

  static async updateMovement(
    id: string, 
    input: UpdateBowelMovementInput
  ): Promise<BowelMovement> {
    if (!input || typeof input !== 'object') {
      throw new Error('Invalid input data');
    }
    
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to update a bowel movement');
    }

    const { data, error } = await supabase
      .from('bowel_movements')
      .update(input)
      .eq('id', id)
      .eq('user_id', user.id) // Only update the current user's movement
      .select()
      .single();

    if (error) {
      console.error('Error updating bowel movement:', error);
      throw new Error(error.message);
    }

    return data;
  }

  static async deleteMovement(id: string): Promise<void> {
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to delete a bowel movement');
    }
    
    const { error } = await supabase
      .from('bowel_movements')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id); // Only delete the current user's movement

    if (error) {
      console.error('Error deleting bowel movement:', error);
      throw new Error(error.message);
    }
  }

  // Analytics and stats
  static async getMovementsForDateRange(
    startDate: string,
    endDate: string
  ): Promise<BowelMovement[]> {
    if (!startDate?.trim() || startDate.length > 100) {
      throw new Error('Invalid start date');
    }
    if (!endDate?.trim() || endDate.length > 100) {
      throw new Error('Invalid end date');
    }
    return this.getMovements(undefined, undefined, startDate.trim(), endDate.trim());
  }

  static async getTodaysMovements(): Promise<BowelMovement[]> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    return this.getMovementsForDateRange(
      startOfDay.toISOString(),
      endOfDay.toISOString()
    );
  }

  static async getWeeklyMovements(): Promise<BowelMovement[]> {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    return this.getMovementsForDateRange(
      weekAgo.toISOString(),
      today.toISOString()
    );
  }

  static async getMonthlyMovements(): Promise<BowelMovement[]> {
    const today = new Date();
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    return this.getMovementsForDateRange(
      monthAgo.toISOString(),
      today.toISOString()
    );
  }

  // User Preferences
  static async getUserPreferences(): Promise<UserPreferences | null> {
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to get user preferences');
    }
    
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id) // Only get the current user's preferences
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // Not found
      }
      console.error('Error fetching user preferences:', error);
      throw new Error(error.message);
    }

    return data;
  }

  static async createUserPreferences(
    preferences: Partial<Omit<UserPreferences, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
  ): Promise<UserPreferences> {
    if (!preferences || typeof preferences !== 'object') {
      throw new Error('Invalid preferences data');
    }
    
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to create user preferences');
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .insert({
        ...preferences,
        user_id: user.id, // Add the user_id from the authenticated user
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating user preferences:', error);
      throw new Error(error.message);
    }

    return data;
  }

  static async updateUserPreferences(
    preferences: Partial<Omit<UserPreferences, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
  ): Promise<UserPreferences> {
    if (!preferences || typeof preferences !== 'object') {
      throw new Error('Invalid preferences data');
    }
    
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to update user preferences');
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .update(preferences)
      .eq('user_id', user.id) // Only update the current user's preferences
      .select()
      .single();

    if (error) {
      console.error('Error updating user preferences:', error);
      throw new Error(error.message);
    }

    return data;
  }

  static async upsertUserPreferences(
    preferences: Partial<Omit<UserPreferences, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
  ): Promise<UserPreferences> {
    if (!preferences || typeof preferences !== 'object') {
      throw new Error('Invalid preferences data');
    }
    
    // Get the current user's ID
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('You must be logged in to upsert user preferences');
    }

    const { data, error } = await supabase
      .from('user_preferences')
      .upsert({
        ...preferences,
        user_id: user.id, // Add the user_id from the authenticated user
      })
      .select()
      .single();

    if (error) {
      console.error('Error upserting user preferences:', error);
      throw new Error(error.message);
    }

    return data;
  }
}