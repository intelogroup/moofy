import React from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Crown, Bell, User } from 'lucide-react-native';
import { router } from 'expo-router';
import { COLORS, SPACING, SHADOWS } from '@/constants/theme';
import Logo from '@/components/Logo';

interface CustomHeaderProps {
  showBackButton?: boolean;
}

export default function CustomHeader({ showBackButton = false }: CustomHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        {/* Left side - Logo and Brand */}
        <View style={styles.leftSection}>
          <Logo size="medium" showText={true} />
        </View>

        {/* Right side - Icons */}
        <View style={styles.rightSection}>
          <TouchableOpacity 
            style={styles.iconButton} 
            activeOpacity={0.7}
            onPress={() => Alert.alert('Premium', 'Upgrade to Premium for advanced features!')}
          >
            <Crown size={18} color={COLORS.accent} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.iconButton} 
            activeOpacity={0.7}
            onPress={() => Alert.alert('Notifications', 'No new notifications')}
          >
            <View style={styles.notificationContainer}>
              <Bell size={18} color={COLORS.textSecondary} />
              <View style={styles.notificationBadge} />
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.avatarButton} 
            activeOpacity={0.7}
            onPress={() => router.push('/profile')}
          >
            <View style={styles.avatar}>
              <User size={16} color={COLORS.white} />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    ...SHADOWS.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    height: 56,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSecondary,
  },
  notificationContainer: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  avatarButton: {
    marginLeft: SPACING.xs,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
});