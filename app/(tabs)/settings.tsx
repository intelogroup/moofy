import React, { useState } from 'react';
import AuthDataTest from '@/components/AuthDataTest';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  Switch
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  User, 
  Camera, 
  Bell, 
  Shield, 
  HelpCircle, 
  LogOut, 
  ChevronRight,
  Moon,
  Smartphone,
  Mail,
  Lock,
  Trash2,
  Star,
  Database
} from 'lucide-react-native';
import { router } from 'expo-router';
import { useAuth } from '@/providers/auth-provider';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';
import { runNewMigrations } from '@/lib/migration';

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showChevron?: boolean;
  rightElement?: React.ReactNode;
  destructive?: boolean;
}

function SettingItem({ 
  icon, 
  title, 
  subtitle, 
  onPress, 
  showChevron = true, 
  rightElement,
  destructive = false 
}: SettingItemProps) {
  return (
    <TouchableOpacity 
      style={styles.settingItem} 
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.settingItemLeft}>
        <View style={[styles.settingIcon, destructive && styles.settingIconDestructive]}>
          {icon}
        </View>
        <View style={styles.settingContent}>
          <Text style={[styles.settingTitle, destructive && styles.settingTitleDestructive]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={styles.settingSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      <View style={styles.settingItemRight}>
        {rightElement}
        {showChevron && !rightElement && (
          <ChevronRight size={20} color={COLORS.textTertiary} />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [isRunningMigration, setIsRunningMigration] = useState(false);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              router.replace('/');
            } catch (error) {
              console.error('Sign out error:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement account deletion
            Alert.alert('Feature Coming Soon', 'Account deletion will be available in a future update.');
          },
        },
      ]
    );
  };

  const handleUpdateAvatar = (event?: any) => {
    event?.stopPropagation();
    router.push('/profile');
  };

  const handleRunNewMigrations = async () => {
    Alert.alert(
      'Run Complete Migration',
      'This will run the complete database schema from database-schema.sql including all tables, indexes, policies, and triggers. Continue?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Run Migration',
          onPress: async () => {
            setIsRunningMigration(true);
            try {
              const result = await runNewMigrations();
              Alert.alert(
                result.success ? 'Success' : 'Error',
                result.message
              );
            } catch (error) {
              console.error('Migration error:', error);
              Alert.alert('Error', 'Failed to run migrations. Check console for details.');
            } finally {
              setIsRunningMigration(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your account and preferences</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={styles.profileCard}
            onPress={() => router.push('/profile')}
            activeOpacity={0.7}
          >
            <View style={styles.profileInfo}>
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <User size={24} color={COLORS.white} />
                </View>
                <TouchableOpacity 
                  style={styles.cameraButton}
                  onPress={handleUpdateAvatar}
                  activeOpacity={0.7}
                >
                  <Camera size={14} color={COLORS.white} />
                </TouchableOpacity>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user?.email?.split('@')[0] || 'User'}
                </Text>
                <Text style={styles.userEmail}>
                  {user?.email || 'user@example.com'}
                </Text>
                <Text style={styles.viewProfile}>Tap to view profile</Text>
              </View>
              <ChevronRight size={20} color={COLORS.textTertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<Mail size={20} color={COLORS.primary} />}
              title="Email Address"
              subtitle={user?.email || 'user@example.com'}
              onPress={() => Alert.alert('Feature Coming Soon', 'Email update will be available in a future update.')}
            />
            <SettingItem
              icon={<Lock size={20} color={COLORS.primary} />}
              title="Change Password"
              subtitle="Update your password"
              onPress={() => Alert.alert('Feature Coming Soon', 'Password change will be available in a future update.')}
            />
          </View>
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<Bell size={20} color={COLORS.secondary} />}
              title="Notifications"
              subtitle="Reminders and updates"
              showChevron={false}
              rightElement={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: COLORS.gray300, true: COLORS.secondary + '40' }}
                  thumbColor={notificationsEnabled ? COLORS.secondary : COLORS.gray400}
                  ios_backgroundColor={COLORS.gray300}
                />
              }
            />
            <SettingItem
              icon={<Moon size={20} color={COLORS.accent} />}
              title="Dark Mode"
              subtitle="Coming soon"
              showChevron={false}
              rightElement={
                <Switch
                  value={darkModeEnabled}
                  onValueChange={setDarkModeEnabled}
                  trackColor={{ false: COLORS.gray300, true: COLORS.accent + '40' }}
                  thumbColor={darkModeEnabled ? COLORS.accent : COLORS.gray400}
                  ios_backgroundColor={COLORS.gray300}
                  disabled={true}
                />
              }
            />
            <SettingItem
              icon={<Smartphone size={20} color={COLORS.info} />}
              title="App Version"
              subtitle="1.0.0"
              showChevron={false}
            />
          </View>
        </View>

        {/* Developer Tools */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Developer</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<Database size={20} color={COLORS.secondary} />}
              title="Database Setup"
              subtitle="Run migrations and setup database"
              onPress={() => router.push('/database-setup')}
            />
            <SettingItem
              icon={<Database size={20} color={COLORS.accent} />}
              title={isRunningMigration ? "Running..." : "Run Complete Migration"}
              subtitle="Run complete database schema from database-schema.sql"
              onPress={isRunningMigration ? undefined : handleRunNewMigrations}
            />
          </View>
          
          {/* Auth Data Test Component */}
          <View style={styles.authDataContainer}>
            <AuthDataTest />
          </View>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<HelpCircle size={20} color={COLORS.info} />}
              title="Help & Support"
              subtitle="Get help and contact us"
              onPress={() => Alert.alert('Feature Coming Soon', 'Help center will be available in a future update.')}
            />
            <SettingItem
              icon={<Star size={20} color={COLORS.accent} />}
              title="Rate App"
              subtitle="Share your feedback"
              onPress={() => Alert.alert('Feature Coming Soon', 'App rating will be available in a future update.')}
            />
            <SettingItem
              icon={<Shield size={20} color={COLORS.primary} />}
              title="Privacy Policy"
              subtitle="How we protect your data"
              onPress={() => router.push('/privacy-policy')}
            />
            <SettingItem
              icon={<Smartphone size={20} color={COLORS.secondary} />}
              title="App Store Assets"
              subtitle="Marketing content for app stores"
              onPress={() => router.push('/app-store-assets')}
            />
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Actions</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<LogOut size={20} color={COLORS.error} />}
              title="Sign Out"
              subtitle="Sign out of your account"
              onPress={handleSignOut}
              destructive={true}
            />
            <SettingItem
              icon={<Trash2 size={20} color={COLORS.error} />}
              title="Delete Account"
              subtitle="Permanently delete your account"
              onPress={handleDeleteAccount}
              destructive={true}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Made with ❤️ for better health tracking
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    ...SHADOWS.sm,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSizes['3xl'],
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: SPACING['2xl'],
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    marginHorizontal: SPACING.xl,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.sm,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: SPACING.lg,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  cameraButton: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    textTransform: 'capitalize',
  },
  userEmail: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  viewProfile: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  settingsGroup: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    ...SHADOWS.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  settingItemLast: {
    borderBottomWidth: 0,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  settingIconDestructive: {
    backgroundColor: COLORS.error + '20',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  settingTitleDestructive: {
    color: COLORS.error,
  },
  settingSubtitle: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING['2xl'],
    alignItems: 'center',
  },
  footerText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
  authDataContainer: {
    marginTop: SPACING.md,
  },
});