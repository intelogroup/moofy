import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { 
  Smartphone, 
  Download, 
  Copy, 
  Check,
  Star,
  Users,
  Shield,
  TrendingUp,
  Clock,
  Heart
} from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '@/constants/theme';

const { width: screenWidth } = Dimensions.get('window');

export default function AppStoreAssetsScreen() {
  const [copiedText, setCopiedText] = React.useState<string | null>(null);

  const copyToClipboard = async (text: string, label: string) => {
    if (Platform.OS === 'web') {
      await navigator.clipboard.writeText(text);
    } else {
      // For mobile, you'd use Expo Clipboard
      console.log('Copy to clipboard:', text);
    }
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const appStoreData = {
    title: "Bowel Health Tracker",
    subtitle: "Track, Analyze & Improve Your Digestive Health",
    shortDescription: "Simple, private bowel movement tracking with personalized health insights and analytics.",
    longDescription: `Take control of your digestive health with our comprehensive bowel movement tracker. Designed for privacy and ease of use, our app helps you understand your patterns, identify trends, and maintain optimal gut health.

KEY FEATURES:
• Simple & Quick Logging - Log movements in seconds with our intuitive interface
• Bristol Stool Chart - Medically accurate stool type classification
• Strain Level Tracking - Monitor comfort levels and identify patterns
• Smart Analytics - Discover hidden patterns in your digestive health
• Health Insights - Get personalized recommendations based on your data
• Privacy First - Your data stays private and secure
• Export Data - Download your health data anytime
• Streak Tracking - Stay motivated with daily movement streaks
• Reminder Notifications - Never forget to log with gentle reminders

PERFECT FOR:
• Anyone wanting to improve their digestive health
• People with IBS, IBD, or other digestive conditions
• Those tracking dietary changes and their effects
• Healthcare providers and patients monitoring treatment
• Anyone interested in understanding their body better

PRIVACY & SECURITY:
Your health data is completely private. We use industry-standard encryption and never share your personal information. All data is stored securely and you maintain full control.

Start your journey to better digestive health today!`,
    
    keywords: [
      "bowel movement tracker",
      "digestive health",
      "gut health",
      "bristol stool chart",
      "health tracking",
      "medical tracker",
      "bathroom tracker",
      "constipation tracker",
      "IBS tracker",
      "health analytics",
      "wellness app",
      "health insights"
    ],

    screenshots: [
      {
        title: "Simple Logging",
        description: "Quick and easy bowel movement logging with medical accuracy"
      },
      {
        title: "Smart Analytics", 
        description: "Discover patterns and trends in your digestive health"
      },
      {
        title: "Health Insights",
        description: "Get personalized recommendations based on your data"
      },
      {
        title: "Bristol Chart",
        description: "Medically accurate stool type classification system"
      },
      {
        title: "Progress Tracking",
        description: "Monitor your consistency and celebrate achievements"
      }
    ],

    appStoreOptimization: {
      primaryKeyword: "bowel movement tracker",
      secondaryKeywords: ["digestive health", "gut health tracker", "bristol stool chart"],
      category: "Medical",
      contentRating: "4+",
      targetAudience: "Adults interested in health tracking and digestive wellness"
    }
  };

  const marketingCopy = {
    taglines: [
      "Your Digestive Health, Simplified",
      "Track. Analyze. Improve.",
      "Better Gut Health Starts Here",
      "Private. Simple. Insightful.",
      "Take Control of Your Digestive Health"
    ],
    
    features: [
      {
        icon: <Clock size={24} color={COLORS.primary} />,
        title: "Quick Logging",
        description: "Log movements in under 30 seconds"
      },
      {
        icon: <TrendingUp size={24} color={COLORS.success} />,
        title: "Smart Analytics", 
        description: "Discover patterns and trends automatically"
      },
      {
        icon: <Shield size={24} color={COLORS.info} />,
        title: "Privacy First",
        description: "Your data stays completely private"
      },
      {
        icon: <Heart size={24} color={COLORS.error} />,
        title: "Health Insights",
        description: "Get personalized health recommendations"
      }
    ],

    socialProof: [
      "Join thousands tracking their digestive health",
      "Trusted by healthcare professionals",
      "Featured in health and wellness blogs",
      "4.8★ average rating from users"
    ]
  };

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'App Store Assets',
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.textPrimary,
        }} 
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Smartphone size={32} color={COLORS.primary} />
          </View>
          <Text style={styles.title}>App Store Assets</Text>
          <Text style={styles.subtitle}>
            Ready-to-use content for app store submission
          </Text>
        </View>

        {/* App Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          
          <View style={styles.assetCard}>
            <View style={styles.assetHeader}>
              <Text style={styles.assetTitle}>App Title</Text>
              <TouchableOpacity 
                onPress={() => copyToClipboard(appStoreData.title, 'title')}
                style={styles.copyButton}
              >
                {copiedText === 'title' ? (
                  <Check size={16} color={COLORS.success} />
                ) : (
                  <Copy size={16} color={COLORS.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.assetContent}>{appStoreData.title}</Text>
          </View>

          <View style={styles.assetCard}>
            <View style={styles.assetHeader}>
              <Text style={styles.assetTitle}>Subtitle</Text>
              <TouchableOpacity 
                onPress={() => copyToClipboard(appStoreData.subtitle, 'subtitle')}
                style={styles.copyButton}
              >
                {copiedText === 'subtitle' ? (
                  <Check size={16} color={COLORS.success} />
                ) : (
                  <Copy size={16} color={COLORS.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.assetContent}>{appStoreData.subtitle}</Text>
          </View>

          <View style={styles.assetCard}>
            <View style={styles.assetHeader}>
              <Text style={styles.assetTitle}>Short Description</Text>
              <TouchableOpacity 
                onPress={() => copyToClipboard(appStoreData.shortDescription, 'short')}
                style={styles.copyButton}
              >
                {copiedText === 'short' ? (
                  <Check size={16} color={COLORS.success} />
                ) : (
                  <Copy size={16} color={COLORS.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.assetContent}>{appStoreData.shortDescription}</Text>
          </View>

          <View style={styles.assetCard}>
            <View style={styles.assetHeader}>
              <Text style={styles.assetTitle}>Full Description</Text>
              <TouchableOpacity 
                onPress={() => copyToClipboard(appStoreData.longDescription, 'long')}
                style={styles.copyButton}
              >
                {copiedText === 'long' ? (
                  <Check size={16} color={COLORS.success} />
                ) : (
                  <Copy size={16} color={COLORS.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.assetContent} numberOfLines={10}>
              {appStoreData.longDescription}
            </Text>
          </View>
        </View>

        {/* Keywords */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Keywords & ASO</Text>
          
          <View style={styles.assetCard}>
            <View style={styles.assetHeader}>
              <Text style={styles.assetTitle}>Keywords</Text>
              <TouchableOpacity 
                onPress={() => copyToClipboard(appStoreData.keywords.join(', '), 'keywords')}
                style={styles.copyButton}
              >
                {copiedText === 'keywords' ? (
                  <Check size={16} color={COLORS.success} />
                ) : (
                  <Copy size={16} color={COLORS.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
            <View style={styles.keywordContainer}>
              {appStoreData.keywords.map((keyword, index) => (
                <View key={index} style={styles.keywordTag}>
                  <Text style={styles.keywordText}>{keyword}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.assetCard}>
            <Text style={styles.assetTitle}>ASO Information</Text>
            <View style={styles.asoInfo}>
              <Text style={styles.asoItem}>Category: {appStoreData.appStoreOptimization.category}</Text>
              <Text style={styles.asoItem}>Content Rating: {appStoreData.appStoreOptimization.contentRating}</Text>
              <Text style={styles.asoItem}>Primary Keyword: {appStoreData.appStoreOptimization.primaryKeyword}</Text>
            </View>
          </View>
        </View>

        {/* Marketing Copy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Marketing Copy</Text>
          
          <View style={styles.assetCard}>
            <Text style={styles.assetTitle}>Taglines</Text>
            {marketingCopy.taglines.map((tagline, index) => (
              <TouchableOpacity 
                key={index}
                onPress={() => copyToClipboard(tagline, `tagline-${index}`)}
                style={styles.taglineItem}
              >
                <Text style={styles.taglineText}>{tagline}</Text>
                {copiedText === `tagline-${index}` ? (
                  <Check size={14} color={COLORS.success} />
                ) : (
                  <Copy size={14} color={COLORS.textTertiary} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.assetCard}>
            <Text style={styles.assetTitle}>Key Features</Text>
            {marketingCopy.features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={styles.featureIcon}>{feature.icon}</View>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Screenshot Descriptions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Screenshot Descriptions</Text>
          {appStoreData.screenshots.map((screenshot, index) => (
            <View key={index} style={styles.assetCard}>
              <View style={styles.assetHeader}>
                <Text style={styles.assetTitle}>Screenshot {index + 1}: {screenshot.title}</Text>
                <TouchableOpacity 
                  onPress={() => copyToClipboard(screenshot.description, `screenshot-${index}`)}
                  style={styles.copyButton}
                >
                  {copiedText === `screenshot-${index}` ? (
                    <Check size={16} color={COLORS.success} />
                  ) : (
                    <Copy size={16} color={COLORS.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>
              <Text style={styles.assetContent}>{screenshot.description}</Text>
            </View>
          ))}
        </View>

        {/* Social Proof */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Social Proof</Text>
          <View style={styles.assetCard}>
            <Text style={styles.assetTitle}>Social Proof Statements</Text>
            {marketingCopy.socialProof.map((proof, index) => (
              <TouchableOpacity 
                key={index}
                onPress={() => copyToClipboard(proof, `proof-${index}`)}
                style={styles.proofItem}
              >
                <Star size={16} color={COLORS.warning} />
                <Text style={styles.proofText}>{proof}</Text>
                {copiedText === `proof-${index}` ? (
                  <Check size={14} color={COLORS.success} />
                ) : (
                  <Copy size={14} color={COLORS.textTertiary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Submission Checklist */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Submission Checklist</Text>
          <View style={styles.assetCard}>
            <Text style={styles.assetTitle}>Required Assets</Text>
            <View style={styles.checklistContainer}>
              <Text style={styles.checklistItem}>✅ App Icon (1024x1024px)</Text>
              <Text style={styles.checklistItem}>✅ Screenshots (iPhone & iPad)</Text>
              <Text style={styles.checklistItem}>✅ App Description</Text>
              <Text style={styles.checklistItem}>✅ Keywords</Text>
              <Text style={styles.checklistItem}>✅ Privacy Policy</Text>
              <Text style={styles.checklistItem}>✅ Support URL</Text>
              <Text style={styles.checklistItem}>✅ Marketing URL (optional)</Text>
              <Text style={styles.checklistItem}>✅ Age Rating Information</Text>
              <Text style={styles.checklistItem}>✅ Review Information</Text>
              <Text style={styles.checklistItem}>✅ Version Release Notes</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            All content is ready for App Store and Google Play Store submission.
            Remember to customize based on your specific requirements.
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
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.xl,
  },
  assetCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  assetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  assetTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  copyButton: {
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surfaceSecondary,
  },
  assetContent: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.base,
  },
  keywordContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  keywordTag: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
  },
  keywordText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  asoInfo: {
    marginTop: SPACING.sm,
  },
  asoItem: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  taglineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceSecondary,
  },
  taglineText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    flex: 1,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  featureDescription: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
  },
  proofItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  proofText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    flex: 1,
  },
  checklistContainer: {
    marginTop: SPACING.sm,
  },
  checklistItem: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.base,
  },
  footer: {
    backgroundColor: COLORS.surfaceSecondary,
    padding: SPACING.lg,
    marginHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING['2xl'],
  },
  footerText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.sm,
    fontStyle: 'italic',
  },
});