import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Mail, Sparkles, CheckCircle, Lock, Eye, EyeOff, UserPlus } from "lucide-react-native";
import { useAuth } from "@/providers/auth-provider";
import { router } from "expo-router";

export default function MoofyApp() {
  const { user, signInWithEmail, signInWithPassword, signUpWithPassword, signOut, loading, error, emailSent } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState<'magic' | 'signin' | 'signup'>('magic');
  const [showPassword, setShowPassword] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (user && !loading) {
      router.replace('/(tabs)/(home)/home');
    }
  }, [user, loading]);

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]);
    
    animation.start();
    
    return () => {
      animation.stop();
    };
  }, []);

  const handleAuth = async () => {
    if (!email || !email.includes("@")) {
      return;
    }
    
    if ((authMode === 'signin' || authMode === 'signup') && !password) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      if (authMode === 'magic') {
        await signInWithEmail(email);
      } else if (authMode === 'signin') {
        await signInWithPassword(email, password);
      } else if (authMode === 'signup') {
        await signUpWithPassword(email, password);
      }
    } finally {
      setIsSubmitting(false);
    }
  };



  if (loading) {
    return (
      <LinearGradient
        colors={["#0ea5e9", "#0284c7", "#0369a1"]}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ActivityIndicator size="large" color="white" />
      </LinearGradient>
    );
  }

  if (user) {
    return (
      <LinearGradient
        colors={["#0ea5e9", "#0284c7", "#0369a1"]}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ActivityIndicator size="large" color="white" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={["#0ea5e9", "#0284c7", "#0369a1"]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.logoContainer}>
              <Sparkles size={60} color="white" />
            </View>
            
            <Text style={styles.appName}>Moofy</Text>
            <Text style={styles.tagline}>Your magical app experience</Text>

            {emailSent ? (
              <View style={styles.successCard}>
                <CheckCircle size={48} color="#10b981" />
                <Text style={styles.successTitle}>
                  {authMode === 'magic' ? 'Check your email!' : 'Account created!'}
                </Text>
                <Text style={styles.successText}>
                  {authMode === 'magic' 
                    ? `We've sent a magic link to ${email}`
                    : `We've sent a confirmation email to ${email}`
                  }
                </Text>
                <Text style={styles.successSubtext}>
                  {authMode === 'magic'
                    ? 'Click the link in the email to sign in'
                    : 'Click the link in the email to verify your account'
                  }
                </Text>
                <TouchableOpacity
                  style={styles.resendButton}
                  onPress={() => {
                    setEmail("");
                    setPassword("");
                    setAuthMode('magic');
                  }}
                >
                  <Text style={styles.resendText}>Try again</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.authCard}>
                <View style={styles.authTabs}>
                  <TouchableOpacity
                    style={[styles.authTab, authMode === 'magic' && styles.authTabActive]}
                    onPress={() => setAuthMode('magic')}
                  >
                    <Mail size={16} color={authMode === 'magic' ? '#0284c7' : '#9ca3af'} />
                    <Text style={[styles.authTabText, authMode === 'magic' && styles.authTabTextActive]}>Magic Link</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.authTab, authMode === 'signin' && styles.authTabActive]}
                    onPress={() => setAuthMode('signin')}
                  >
                    <Lock size={16} color={authMode === 'signin' ? '#0284c7' : '#9ca3af'} />
                    <Text style={[styles.authTabText, authMode === 'signin' && styles.authTabTextActive]}>Sign In</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.authTab, authMode === 'signup' && styles.authTabActive]}
                    onPress={() => setAuthMode('signup')}
                  >
                    <UserPlus size={16} color={authMode === 'signup' ? '#0284c7' : '#9ca3af'} />
                    <Text style={[styles.authTabText, authMode === 'signup' && styles.authTabTextActive]}>Sign Up</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.authTitle}>
                  {authMode === 'magic' && 'Sign in with magic link'}
                  {authMode === 'signin' && 'Sign in to your account'}
                  {authMode === 'signup' && 'Create your account'}
                </Text>
                <Text style={styles.authSubtitle}>
                  {authMode === 'magic' && 'No password needed - just your email'}
                  {authMode === 'signin' && 'Enter your email and password'}
                  {authMode === 'signup' && 'Enter your email and create a password'}
                </Text>

                <View style={styles.inputContainer}>
                  <Mail size={20} color="#9ca3af" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your email"
                    placeholderTextColor="#9ca3af"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isSubmitting}
                  />
                </View>

                {(authMode === 'signin' || authMode === 'signup') && (
                  <View style={styles.inputContainer}>
                    <Lock size={20} color="#9ca3af" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your password"
                      placeholderTextColor="#9ca3af"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!isSubmitting}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.passwordToggle}
                    >
                      {showPassword ? (
                        <EyeOff size={20} color="#9ca3af" />
                      ) : (
                        <Eye size={20} color="#9ca3af" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {error && (
                  <Text style={styles.errorText}>{error}</Text>
                )}

                <TouchableOpacity
                  style={[
                    styles.authButton,
                    (!email || isSubmitting || ((authMode === 'signin' || authMode === 'signup') && !password)) && styles.authButtonDisabled,
                  ]}
                  onPress={handleAuth}
                  disabled={!email || isSubmitting || ((authMode === 'signin' || authMode === 'signup') && !password)}
                  activeOpacity={0.8}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <>
                      {authMode === 'magic' && <Mail size={20} color="white" />}
                      {authMode === 'signin' && <Lock size={20} color="white" />}
                      {authMode === 'signup' && <UserPlus size={20} color="white" />}
                      <Text style={styles.authButtonText}>
                        {authMode === 'magic' && 'Send Magic Link'}
                        {authMode === 'signin' && 'Sign In'}
                        {authMode === 'signup' && 'Create Account'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 25,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  appName: {
    fontSize: 48,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
  },
  tagline: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 40,
  },
  authCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 30,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  authTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 8,
    textAlign: "center",
  },
  authSubtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 24,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: "#1f2937",
  },
  authTabs: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  authTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  authTabActive: {
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  authTabText: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "500",
  },
  authTabTextActive: {
    color: "#0284c7",
    fontWeight: "600",
  },
  passwordToggle: {
    padding: 4,
  },
  authButton: {
    backgroundColor: "#0284c7",
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  authButtonDisabled: {
    opacity: 0.5,
  },
  authButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 14,
    marginBottom: 12,
    textAlign: "center",
  },
  successCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 30,
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1f2937",
    marginTop: 16,
    marginBottom: 8,
  },
  successText: {
    fontSize: 16,
    color: "#4b5563",
    textAlign: "center",
    marginBottom: 4,
  },
  successSubtext: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: 24,
  },
  resendButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  resendText: {
    color: "#0284c7",
    fontSize: 16,
    fontWeight: "600",
  },
  authenticatedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  welcomeTitle: {
    fontSize: 36,
    fontWeight: "bold",
    color: "white",
    marginBottom: 8,
  },
  userEmail: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 40,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 30,
    width: "100%",
    maxWidth: 400,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 12,
    textAlign: "center",
  },
  cardText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 24,
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  signOutText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});