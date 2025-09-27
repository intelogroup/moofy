import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Stack } from 'expo-router';
import { Shield, Mail, ExternalLink } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '@/constants/theme';

export default function PrivacyPolicyScreen() {
  const handleEmailPress = () => {
    Linking.openURL('mailto:support@bowelhealthtracker.com');
  };

  const handleWebsitePress = () => {
    Linking.openURL('https://bowelhealthtracker.com');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Privacy Policy',
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.textPrimary,
        }} 
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Shield size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>Privacy Policy</Text>
          <Text style={styles.subtitle}>
            Your privacy is important to us. This policy explains how we collect, use, and protect your information.
          </Text>
          <Text style={styles.lastUpdated}>Last updated: December 26, 2024</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. Information We Collect</Text>
            <Text style={styles.sectionText}>
              We collect information you provide directly to us, including:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>• Bowel movement logs and health data</Text>
              <Text style={styles.bulletPoint}>• Account information (email, preferences)</Text>
              <Text style={styles.bulletPoint}>• Usage analytics and app performance data</Text>
              <Text style={styles.bulletPoint}>• Device information for notifications</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
            <Text style={styles.sectionText}>
              We use the information we collect to:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>• Provide and maintain our health tracking services</Text>
              <Text style={styles.bulletPoint}>• Generate personalized health insights and analytics</Text>
              <Text style={styles.bulletPoint}>• Send you notifications and reminders (if enabled)</Text>
              <Text style={styles.bulletPoint}>• Improve our app and develop new features</Text>
              <Text style={styles.bulletPoint}>• Provide customer support</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>3. Data Storage and Security</Text>
            <Text style={styles.sectionText}>
              Your health data is stored securely using industry-standard encryption:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>• All data is encrypted in transit and at rest</Text>
              <Text style={styles.bulletPoint}>• We use Supabase for secure cloud storage</Text>
              <Text style={styles.bulletPoint}>• Local data is stored securely on your device</Text>
              <Text style={styles.bulletPoint}>• We implement regular security audits and updates</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>4. Data Sharing and Disclosure</Text>
            <Text style={styles.sectionText}>
              We do not sell, trade, or otherwise transfer your personal health information to third parties, except:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>• With your explicit consent</Text>
              <Text style={styles.bulletPoint}>• To comply with legal obligations</Text>
              <Text style={styles.bulletPoint}>• To protect our rights and safety</Text>
              <Text style={styles.bulletPoint}>• In case of business transfer (with notice)</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>5. Your Rights and Choices</Text>
            <Text style={styles.sectionText}>
              You have the right to:
            </Text>
            <View style={styles.bulletList}>
              <Text style={styles.bulletPoint}>• Access and export your data at any time</Text>
              <Text style={styles.bulletPoint}>• Delete your account and all associated data</Text>
              <Text style={styles.bulletPoint}>• Opt out of notifications and marketing communications</Text>
              <Text style={styles.bulletPoint}>• Request corrections to your information</Text>
              <Text style={styles.bulletPoint}>• Withdraw consent for data processing</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>6. Health Information Disclaimer</Text>
            <Text style={styles.sectionText}>
              This app is for informational purposes only and is not intended to replace professional medical advice. 
              Always consult with a healthcare provider for medical concerns. We are not responsible for any health 
              decisions made based on the information provided by this app.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>7. Children's Privacy</Text>
            <Text style={styles.sectionText}>
              Our service is not intended for children under 13 years of age. We do not knowingly collect personal 
              information from children under 13. If you are a parent or guardian and believe your child has provided 
              us with personal information, please contact us.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>8. International Data Transfers</Text>
            <Text style={styles.sectionText}>
              Your information may be transferred to and processed in countries other than your own. We ensure 
              appropriate safeguards are in place to protect your information in accordance with this privacy policy.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>9. Changes to This Policy</Text>
            <Text style={styles.sectionText}>
              We may update this privacy policy from time to time. We will notify you of any changes by posting 
              the new policy in the app and updating the "Last updated" date. Your continued use of the app 
              constitutes acceptance of the updated policy.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>10. Contact Us</Text>
            <Text style={styles.sectionText}>
              If you have any questions about this privacy policy or our data practices, please contact us:
            </Text>
            
            <TouchableOpacity style={styles.contactButton} onPress={handleEmailPress}>
              <Mail size={20} color={COLORS.primary} />
              <Text style={styles.contactText}>support@bowelhealthtracker.com</Text>
              <ExternalLink size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.contactButton} onPress={handleWebsitePress}>
              <ExternalLink size={20} color={COLORS.primary} />
              <Text style={styles.contactText}>bowelhealthtracker.com</Text>
              <ExternalLink size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              By using our app, you acknowledge that you have read and understood this privacy policy.
            </Text>
          </View>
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSizes['3xl'],
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.base,
    marginBottom: SPACING.md,
  },
  lastUpdated: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
  },
  content: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING['2xl'],
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  sectionText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.base,
    marginBottom: SPACING.sm,
  },
  bulletList: {
    marginLeft: SPACING.md,
  },
  bulletPoint: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.base,
    marginBottom: SPACING.xs,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.sm,
    gap: SPACING.sm,
  },
  contactText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  footer: {
    backgroundColor: COLORS.surfaceSecondary,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.xl,
  },
  footerText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.sm,
    fontStyle: 'italic',
  },
});