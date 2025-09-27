import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SHADOWS } from '@/constants/theme';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export default function Logo({ size = 'medium', showText = true }: LogoProps) {
  const logoSize = size === 'small' ? 24 : size === 'large' ? 48 : 32;
  const fontSize = size === 'small' ? 12 : size === 'large' ? 24 : 18;
  const textSize = size === 'small' ? TYPOGRAPHY.fontSizes.base : size === 'large' ? TYPOGRAPHY.fontSizes['2xl'] : TYPOGRAPHY.fontSizes.xl;

  return (
    <View style={styles.container}>
      <View style={[
        styles.logoContainer,
        {
          width: logoSize,
          height: logoSize,
          borderRadius: logoSize * 0.25,
        }
      ]}>
        <Text style={[styles.logoText, { fontSize }]}>💩</Text>
      </View>
      {showText && (
        <Text style={[styles.brandText, { fontSize: textSize }]}>Moofy</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoContainer: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  logoText: {
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.white,
  },
  brandText: {
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
});