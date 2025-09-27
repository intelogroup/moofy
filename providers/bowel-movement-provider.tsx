import { useState, useCallback, useMemo, useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { CreateBowelMovementInput, BowelMovement } from '@/types/bowel-movement';
import { BowelMovementService } from '@/lib/bowel-movement-service';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY = 'bowel_movements';

// Local movement type for the app
interface LocalBowelMovement {
  id: string;
  timestamp: Date;
  success: boolean;
  strainLevel: number;
  bristolType?: number;
  duration?: number;
  notes?: string;
}

interface BowelMovementContextType {
  movements: LocalBowelMovement[];
  isLoading: boolean;
  error: string | null;
  addMovement: (movement: CreateBowelMovementInput) => Promise<void>;
  deleteMovement: (id: string) => Promise<void>;
  updateMovement: (id: string, movement: Partial<CreateBowelMovementInput>) => Promise<void>;
  getTodayMovements: () => LocalBowelMovement[];
  getWeeklyAverage: () => number;
  getStreak: () => number;
  getDaysSinceLastMovement: () => number;
  getMovementsByDateRange: (startDate: Date, endDate: Date) => LocalBowelMovement[];
  getConsistencyScore: () => number;
  getStrainDistribution: () => { [key: number]: number };
  getBristolDistribution: () => { [key: number]: number };
  getTimeOfDayPattern: () => { [hour: number]: number };
  getWeeklyPattern: () => { [day: number]: number };
  getAverageDuration: () => number;
}

export const [BowelMovementProvider, useBowelMovements] = createContextHook<BowelMovementContextType>(() => {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Load movements from local storage first, then update from Supabase if available
  const movementsQuery = useQuery({
    queryKey: ['bowel-movements'],
    queryFn: async (): Promise<LocalBowelMovement[]> => {
      try {
        // First try to load from local storage for immediate display
        let localMovements: LocalBowelMovement[] = [];
        try {
          const stored = await AsyncStorage.getItem(STORAGE_KEY);
          if (stored) {
            const movements = JSON.parse(stored);
            localMovements = movements.map((m: any) => ({
              ...m,
              timestamp: new Date(m.timestamp),
            }));
            console.log('Loaded movements from local storage:', localMovements.length);
          }
        } catch (storageError) {
          console.error('Error loading movements from local storage:', storageError);
          // Continue with empty array if local storage fails
        }
        
        return localMovements;
      } catch (error) {
        console.error('Unexpected error loading movements from local storage:', error);
        return [];
      }
    },
  });
  
  // Get the current auth state to use for enabling/disabling the Supabase query
  const [authUser, setAuthUser] = useState<any>(null);
  
  // Check auth state whenever we need to decide whether to fetch from Supabase
  useEffect(() => {
    const checkAuthState = async () => {
      const { data } = await supabase.auth.getUser();
      setAuthUser(data.user);
    };
    
    checkAuthState();
    
    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user || null);
      
      // When user signs in, invalidate the query to trigger a refetch
      if (session?.user) {
        console.log('User signed in, invalidating queries to refetch data');
        queryClient.invalidateQueries({ queryKey: ['supabase-bowel-movements'] });
      }
    });
    
    return () => subscription.unsubscribe();
  }, [queryClient]);

  // Separate query to fetch from Supabase and update local storage
  const supabaseMovementsQuery = useQuery({
    queryKey: ['supabase-bowel-movements'],
    queryFn: async (): Promise<LocalBowelMovement[]> => {
      try {
        // User is logged in, try to get data from Supabase
        console.log('Fetching data from Supabase...');
        const supabaseMovements = await BowelMovementService.getMovements();
        console.log('Loaded movements from Supabase:', supabaseMovements.length);
        
        // Convert Supabase format to local format
        const localMovements: LocalBowelMovement[] = supabaseMovements.map((m: BowelMovement) => ({
          id: m.id,
          timestamp: new Date(m.logged_at),
          success: m.success,
          strainLevel: m.strain_level || 3,
          bristolType: m.bristol_type,
          duration: m.duration_minutes,
          notes: m.notes,
        }));
        
        // Update local storage with Supabase data
        await saveMovements(localMovements);
        return localMovements;
      } catch (error: any) {
        // Handle specific Supabase errors
        console.error('Error loading from Supabase, falling back to local storage:', error);
        
        // If the error is auth-related, don't show it to the user as it's expected when not logged in
        if (error.message && error.message.includes('logged in')) {
          console.log('Auth-related error, using local data silently');
        } else {
          // For other errors, set the error state
          setError(`Failed to load data: ${error.message || 'Unknown error'}`);  
        }
        
        // Return current local data if anything fails
        return movementsQuery.data || [];
      }
    },
    enabled: !!authUser, // Only enabled when user is logged in
    retry: 1, // Only retry once to avoid excessive retries on auth errors
    retryDelay: 1000, // Wait 1 second before retrying
  });

  // Save movements to AsyncStorage
  const saveMovements = useCallback(async (movements: LocalBowelMovement[]) => {
    try {
      if (!movements || !Array.isArray(movements)) {
        throw new Error('Invalid movements data');
      }
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(movements));
    } catch (error) {
      console.error('Error saving movements:', error);
      throw new Error('Failed to save movements');
    }
  }, []);

  // Add movement mutation
  const addMovementMutation = useMutation({
    mutationFn: async (movementInput: CreateBowelMovementInput) => {
      try {
        // Check if user is logged in before trying to save to Supabase
        const { data: { user } } = await supabase.auth.getUser();
        let supabaseResult: BowelMovement | null = null;
        
        if (user) {
          // User is logged in, try to save to Supabase
          try {
            supabaseResult = await BowelMovementService.createMovement(movementInput);
            console.log('Movement saved to Supabase:', supabaseResult);
          } catch (supabaseError) {
            console.error('Error saving to Supabase, saving locally only:', supabaseError);
          }
        } else {
          console.log('User not logged in, saving locally only');
        }
        
        // Save locally for offline access
        const currentMovements = movementsQuery.data || [];
        const newMovement: LocalBowelMovement = {
          id: supabaseResult?.id || Date.now().toString(),
          timestamp: supabaseResult ? new Date(supabaseResult.logged_at) : new Date(),
          success: movementInput.success,
          strainLevel: movementInput.strain_level || 3,
          bristolType: movementInput.bristol_type,
          duration: movementInput.duration_minutes,
          notes: movementInput.notes,
        };
        const updatedMovements = [newMovement, ...currentMovements];
        await saveMovements(updatedMovements);
        return updatedMovements;
      } catch (error) {
        console.error('Error saving to Supabase:', error);
        // Fallback to local storage only if Supabase fails
        const currentMovements = movementsQuery.data || [];
        const newMovement: LocalBowelMovement = {
          id: Date.now().toString(),
          timestamp: new Date(),
          success: movementInput.success,
          strainLevel: movementInput.strain_level || 3,
          bristolType: movementInput.bristol_type,
          duration: movementInput.duration_minutes,
          notes: movementInput.notes,
        };
        const updatedMovements = [newMovement, ...currentMovements];
        await saveMovements(updatedMovements);
        return updatedMovements;
      }
    },
    onSuccess: (updatedMovements) => {
      if (updatedMovements && Array.isArray(updatedMovements)) {
        queryClient.setQueryData(['bowel-movements'], updatedMovements);
        // Also invalidate Supabase query to ensure consistency
        queryClient.invalidateQueries({ queryKey: ['supabase-bowel-movements'] });
        setError(null);
      }
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add movement';
      console.error('Error adding movement:', errorMessage);
      setError('Failed to add movement');
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to save movement. Please try again.');
      }
    },
  });

  // Delete movement mutation
  const deleteMovementMutation = useMutation({
    mutationFn: async (id: string) => {
      try {
        // Check if user is logged in before trying to delete from Supabase
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // User is logged in, try to delete from Supabase
          try {
            await BowelMovementService.deleteMovement(id);
            console.log('Movement deleted from Supabase:', id);
          } catch (supabaseError) {
            console.error('Error deleting from Supabase, deleting locally only:', supabaseError);
          }
        } else {
          console.log('User not logged in, deleting locally only');
        }
        
        // Update local storage
        const currentMovements = movementsQuery.data || [];
        const updatedMovements = currentMovements.filter(m => m.id !== id);
        await saveMovements(updatedMovements);
        return updatedMovements;
      } catch (error) {
        console.error('Error deleting from Supabase:', error);
        // Fallback to local storage only if Supabase fails
        const currentMovements = movementsQuery.data || [];
        const updatedMovements = currentMovements.filter(m => m.id !== id);
        await saveMovements(updatedMovements);
        return updatedMovements;
      }
    },
    onSuccess: (updatedMovements) => {
      if (updatedMovements && Array.isArray(updatedMovements)) {
        queryClient.setQueryData(['bowel-movements'], updatedMovements);
        // Also invalidate Supabase query to ensure consistency
        queryClient.invalidateQueries({ queryKey: ['supabase-bowel-movements'] });
        setError(null);
      }
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete movement';
      console.error('Error deleting movement:', errorMessage);
      setError('Failed to delete movement');
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to delete movement. Please try again.');
      }
    },
  });

  // Update movement mutation
  const updateMovementMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<CreateBowelMovementInput> }) => {
      try {
        // Check if user is logged in before trying to update in Supabase
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // User is logged in, try to update in Supabase
          try {
            await BowelMovementService.updateMovement(id, updates);
            console.log('Movement updated in Supabase:', id);
          } catch (supabaseError) {
            console.error('Error updating in Supabase, updating locally only:', supabaseError);
          }
        } else {
          console.log('User not logged in, updating locally only');
        }
        
        // Update local storage
        const currentMovements = movementsQuery.data || [];
        const updatedMovements = currentMovements.map(m => 
          m.id === id ? { 
            ...m, 
            success: updates.success !== undefined ? updates.success : m.success,
            strainLevel: updates.strain_level !== undefined ? updates.strain_level : m.strainLevel,
            bristolType: updates.bristol_type !== undefined ? updates.bristol_type : m.bristolType,
            duration: updates.duration_minutes !== undefined ? updates.duration_minutes : m.duration,
            notes: updates.notes !== undefined ? updates.notes : m.notes,
          } : m
        );
        await saveMovements(updatedMovements);
        return updatedMovements;
      } catch (error) {
        console.error('Error updating in Supabase:', error);
        // Fallback to local storage only if Supabase fails
        const currentMovements = movementsQuery.data || [];
        const updatedMovements = currentMovements.map(m => 
          m.id === id ? { 
            ...m, 
            success: updates.success !== undefined ? updates.success : m.success,
            strainLevel: updates.strain_level !== undefined ? updates.strain_level : m.strainLevel,
            bristolType: updates.bristol_type !== undefined ? updates.bristol_type : m.bristolType,
            duration: updates.duration_minutes !== undefined ? updates.duration_minutes : m.duration,
            notes: updates.notes !== undefined ? updates.notes : m.notes,
          } : m
        );
        await saveMovements(updatedMovements);
        return updatedMovements;
      }
    },
    onSuccess: (updatedMovements) => {
      if (updatedMovements && Array.isArray(updatedMovements)) {
        queryClient.setQueryData(['bowel-movements'], updatedMovements);
        // Also invalidate Supabase query to ensure consistency
        queryClient.invalidateQueries({ queryKey: ['supabase-bowel-movements'] });
        setError(null);
      }
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update movement';
      console.error('Error updating movement:', errorMessage);
      setError('Failed to update movement');
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to update movement. Please try again.');
      }
    },
  });

  // Use Supabase data if available, otherwise use local storage data
  // Wrap in useMemo to maintain referential stability for dependent hooks
  const movements = useMemo(() => {
    // If user is logged in and Supabase data is available, use it
    if (authUser && supabaseMovementsQuery.data && supabaseMovementsQuery.data.length > 0) {
      return supabaseMovementsQuery.data;
    }
    // Otherwise fall back to local data
    return movementsQuery.data || [];
  }, [authUser, supabaseMovementsQuery.data, movementsQuery.data]);

  // Helper functions
  const getTodayMovements = useCallback((): LocalBowelMovement[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return movements.filter(m => 
      m.timestamp >= today && m.timestamp < tomorrow
    );
  }, [movements]);

  const getWeeklyAverage = useCallback((): number => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const weekMovements = movements.filter(m => m.timestamp >= oneWeekAgo);
    return Math.round((weekMovements.length / 7) * 10) / 10;
  }, [movements]);

  const getStreak = useCallback((): number => {
    if (movements.length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      checkDate.setHours(0, 0, 0, 0);
      
      const nextDay = new Date(checkDate);
      nextDay.setDate(nextDay.getDate() + 1);
      
      const hasMovement = movements.some(m => 
        m.timestamp >= checkDate && m.timestamp < nextDay
      );
      
      if (hasMovement) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  }, [movements]);

  const getDaysSinceLastMovement = useCallback((): number => {
    if (movements.length === 0) return -1;
    
    const lastMovement = movements[0]; // Assuming movements are sorted by timestamp desc
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastMovement.timestamp.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }, [movements]);

  const getMovementsByDateRange = useCallback((startDate: Date, endDate: Date): LocalBowelMovement[] => {
    return movements.filter(m => 
      m.timestamp >= startDate && m.timestamp <= endDate
    );
  }, [movements]);

  const getConsistencyScore = useCallback((): number => {
    if (movements.length === 0) return 0;
    
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    
    const recentMovements = movements.filter(m => m.timestamp >= last30Days);
    
    if (recentMovements.length === 0) return 0;
    
    // Calculate regularity score (0-50 points)
    const daysWithMovements = new Set();
    recentMovements.forEach(m => {
      const dateKey = m.timestamp.toDateString();
      daysWithMovements.add(dateKey);
    });
    
    const regularityScore = Math.min((daysWithMovements.size / 30) * 50, 50);
    
    // Calculate quality score based on strain levels (0-50 points)
    const avgStrain = recentMovements.reduce((sum, m) => sum + m.strainLevel, 0) / recentMovements.length;
    const qualityScore = Math.max(0, 50 - (avgStrain - 1) * 12.5);
    
    return Math.round(regularityScore + qualityScore);
  }, [movements]);

  const getStrainDistribution = useCallback((): { [key: number]: number } => {
    const distribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    movements.forEach(m => {
      distribution[m.strainLevel] = (distribution[m.strainLevel] || 0) + 1;
    });
    
    return distribution;
  }, [movements]);

  const getBristolDistribution = useCallback((): { [key: number]: number } => {
    const distribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
    
    movements.forEach(m => {
      if (m.bristolType) {
        distribution[m.bristolType] = (distribution[m.bristolType] || 0) + 1;
      }
    });
    
    return distribution;
  }, [movements]);

  const getTimeOfDayPattern = useCallback((): { [hour: number]: number } => {
    const pattern: { [hour: number]: number } = {};
    
    for (let i = 0; i < 24; i++) {
      pattern[i] = 0;
    }
    
    movements.forEach(m => {
      const hour = m.timestamp.getHours();
      pattern[hour] = (pattern[hour] || 0) + 1;
    });
    
    return pattern;
  }, [movements]);

  const getWeeklyPattern = useCallback((): { [day: number]: number } => {
    const pattern: { [day: number]: number } = {};
    
    for (let i = 0; i < 7; i++) {
      pattern[i] = 0;
    }
    
    movements.forEach(m => {
      const day = m.timestamp.getDay();
      pattern[day] = (pattern[day] || 0) + 1;
    });
    
    return pattern;
  }, [movements]);

  const getAverageDuration = useCallback((): number => {
    const movementsWithDuration = movements.filter(m => m.duration && m.duration > 0);
    
    if (movementsWithDuration.length === 0) return 0;
    
    const totalDuration = movementsWithDuration.reduce((sum, m) => sum + (m.duration || 0), 0);
    return Math.round((totalDuration / movementsWithDuration.length) * 10) / 10;
  }, [movements]);

  // Effect to update local storage when Supabase data is fetched
  useEffect(() => {
    if (authUser && supabaseMovementsQuery.data && supabaseMovementsQuery.data.length > 0) {
      console.log('Updating local cache with Supabase data');
      // Update queryClient with the latest data
      queryClient.setQueryData(['bowel-movements'], supabaseMovementsQuery.data);
    }
  }, [authUser, supabaseMovementsQuery.data, queryClient]);

  const contextValue = useMemo(() => ({
    movements,
    isLoading: movementsQuery.isLoading || (authUser && supabaseMovementsQuery.isLoading),
    error,
    addMovement: async (movement: CreateBowelMovementInput) => {
      if (!movement || typeof movement.success !== 'boolean') {
        throw new Error('Invalid movement data');
      }
      await addMovementMutation.mutateAsync(movement);
    },
    deleteMovement: async (id: string) => {
      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new Error('Invalid movement ID');
      }
      await deleteMovementMutation.mutateAsync(id);
    },
    updateMovement: async (id: string, updates: Partial<CreateBowelMovementInput>) => {
      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new Error('Invalid movement ID');
      }
      if (!updates || typeof updates !== 'object') {
        throw new Error('Invalid updates data');
      }
      await updateMovementMutation.mutateAsync({ id, updates });
    },
    getTodayMovements,
    getWeeklyAverage,
    getStreak,
    getDaysSinceLastMovement,
    getMovementsByDateRange,
    getConsistencyScore,
    getStrainDistribution,
    getBristolDistribution,
    getTimeOfDayPattern,
    getWeeklyPattern,
    getAverageDuration,
  }), [
    movements,
    movementsQuery.isLoading,
    authUser,
    supabaseMovementsQuery.isLoading,
    error,
    addMovementMutation,
    deleteMovementMutation,
    updateMovementMutation,
    getTodayMovements,
    getWeeklyAverage,
    getStreak,
    getDaysSinceLastMovement,
    getMovementsByDateRange,
    getConsistencyScore,
    getStrainDistribution,
    getBristolDistribution,
    getTimeOfDayPattern,
    getWeeklyPattern,
    getAverageDuration,
  ]);

  return contextValue;
});