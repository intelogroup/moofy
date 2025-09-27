import { useState, useEffect, useCallback, useMemo } from "react";
import createContextHook from "@nkzw/create-context-hook";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import { supabase } from "@/lib/supabase";
import type { User, AuthChangeEvent, Session } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  emailSent: boolean;
  signInWithEmail: (email: string) => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUpWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } catch (err) {
        console.error("Error checking session:", err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user ?? null);
      setEmailSent(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    // Handle deep links for magic link authentication
    const handleDeepLink = async (url: string) => {
      if (url?.trim() && url.length < 2000) {
        const parsed = Linking.parse(url);
        const { access_token, refresh_token } = parsed.queryParams as any;
        
        if (access_token && refresh_token) {
          try {
            const { data, error } = await supabase.auth.setSession({
              access_token,
              refresh_token,
            });
            
            if (error) throw error;
            setUser(data.user);
            setEmailSent(false);
          } catch (err) {
            console.error("Error handling deep link:", err);
            setError("Failed to authenticate. Please try again.");
          }
        }
      }
    };

    if (Platform.OS !== "web") {
      // Check if app was opened with a deep link
      Linking.getInitialURL().then((url) => {
        if (url?.trim() && url.length < 2000) handleDeepLink(url);
      });

      // Listen for deep links while app is open
      const subscription = Linking.addEventListener("url", (event) => {
        if (event.url?.trim() && event.url.length < 2000) {
          handleDeepLink(event.url);
        }
      });

      return () => subscription.remove();
    } else {
      // For web, handle URL hash changes (Supabase auth redirects)
      const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash && hash.includes('access_token')) {
          handleDeepLink(window.location.href);
        }
      };

      // Check initial URL
      handleHashChange();
      
      // Listen for hash changes
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string) => {
    setError(null);
    
    try {
      const redirectTo = Platform.select({
        web: window.location.origin,
        default: Linking.createURL("/"),
      });

      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo,
        },
      });

      if (error) throw error;
      
      setEmailSent(true);
      
      // On web, we can use WebBrowser to keep the user in the same context
      if (Platform.OS === "web") {
        // User will click the link in their email
      }
    } catch (err: any) {
      console.error("Sign in error:", err);
      setError(err.message || "Failed to send magic link. Please try again.");
      setEmailSent(false);
    }
  }, []);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    setError(null);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      
      setUser(data.user);
      setEmailSent(false);
    } catch (err: any) {
      console.error("Sign in with password error:", err);
      setError(err.message || "Failed to sign in. Please check your credentials.");
    }
  }, []);

  const signUpWithPassword = useCallback(async (email: string, password: string) => {
    setError(null);
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;
      
      if (data.user && !data.user.email_confirmed_at) {
        setEmailSent(true);
      } else {
        setUser(data.user);
      }
    } catch (err: any) {
      console.error("Sign up error:", err);
      setError(err.message || "Failed to create account. Please try again.");
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
      setEmailSent(false);
      setError(null);
      

    } catch (err: any) {
      console.error("Sign out error:", err);
      setError(err.message || "Failed to sign out. Please try again.");
    }
  }, []);

  return useMemo(() => ({
    user,
    loading,
    error,
    emailSent,
    signInWithEmail,
    signInWithPassword,
    signUpWithPassword,
    signOut,
  }), [user, loading, error, emailSent, signInWithEmail, signInWithPassword, signUpWithPassword, signOut]);
});