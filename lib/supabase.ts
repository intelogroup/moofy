import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

// You'll need to replace these with your actual Supabase project credentials
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "https://zvtvbbrdtquoyxyngclr.supabase.co";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp2dHZiYnJkdHF1b3l4eW5nY2xyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4MTcyMjcsImV4cCI6MjA3NDM5MzIyN30.1Q8O2SFtTX1g76U3-eIXAWm2GtTZ6AX-8lwoPvn6gvg";

// Custom storage for React Native
const customStorage = {
  getItem: async (key: string) => {
    if (!key?.trim() || key.length > 100) return null;
    
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        const sanitizedKey = key.trim();
        return localStorage.getItem(sanitizedKey);
      }
      return null;
    }
    
    // Use dynamic import for AsyncStorage to avoid direct import
    const { default: AsyncStorage } = await import("@react-native-async-storage/async-storage");
    const sanitizedKey = key.trim();
    return AsyncStorage.getItem(sanitizedKey);
  },
  setItem: async (key: string, value: string) => {
    if (!key?.trim() || key.length > 100 || !value?.trim() || value.length > 10000) return;
    
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        const sanitizedKey = key.trim();
        const sanitizedValue = value.trim();
        return localStorage.setItem(sanitizedKey, sanitizedValue);
      }
      return;
    }
    
    // Use dynamic import for AsyncStorage to avoid direct import
    const { default: AsyncStorage } = await import("@react-native-async-storage/async-storage");
    const sanitizedKey = key.trim();
    const sanitizedValue = value.trim();
    return AsyncStorage.setItem(sanitizedKey, sanitizedValue);
  },
  removeItem: async (key: string) => {
    if (!key?.trim() || key.length > 100) return;
    
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        const sanitizedKey = key.trim();
        return localStorage.removeItem(sanitizedKey);
      }
      return;
    }
    
    // Use dynamic import for AsyncStorage to avoid direct import
    const { default: AsyncStorage } = await import("@react-native-async-storage/async-storage");
    const sanitizedKey = key.trim();
    return AsyncStorage.removeItem(sanitizedKey);
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: customStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === "web",
  },
});