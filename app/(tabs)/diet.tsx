import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  Apple, 
  Leaf, 
  ExternalLink, 
  ChevronRight,
  Info,
  Calendar,
  Lightbulb
} from 'lucide-react-native';
import { COLORS } from '@/constants/theme';
import CustomHeader from '@/components/CustomHeader';

interface NutritionalTip {
  id: string;
  title: string;
  description: string;
  benefits: string[];
  sources: string[];
  references: {
    title: string;
    url: string;
  }[];
}

interface DailySuggestion {
  id: string;
  compound: string;
  definition: string;
  benefits: string;
  foods: string[];
  dosage?: string;
  references: {
    title: string;
    url: string;
  }[];
}

const nutritionalTips: NutritionalTip[] = [
  {
    id: '1',
    title: 'Increase Fiber Intake',
    description: 'Dietary fiber is crucial for healthy bowel movements and preventing constipation.',
    benefits: [
      'Adds bulk to stool',
      'Promotes regular bowel movements',
      'Feeds beneficial gut bacteria',
      'Reduces IBS symptoms'
    ],
    sources: ['Fruits', 'Vegetables', 'Whole grains', 'Legumes', 'Nuts'],
    references: [
      {
        title: 'Dietary fiber and health outcomes - PubMed',
        url: 'https://pubmed.ncbi.nlm.nih.gov/31041449/'
      }
    ]
  },
  {
    id: '2',
    title: 'Stay Hydrated',
    description: 'Adequate water intake is essential for preventing constipation and maintaining healthy digestion.',
    benefits: [
      'Softens stool',
      'Prevents dehydration-related constipation',
      'Supports overall digestive health',
      'Helps fiber work effectively'
    ],
    sources: ['Water', 'Herbal teas', 'Fruits with high water content'],
    references: [
      {
        title: 'Water intake and constipation - NIH',
        url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/constipation'
      }
    ]
  },
  {
    id: '3',
    title: 'Probiotics for Gut Health',
    description: 'Beneficial bacteria that support digestive health and may help with IBS symptoms.',
    benefits: [
      'Improves gut microbiome',
      'Reduces IBS symptoms',
      'Enhances immune function',
      'May reduce inflammation'
    ],
    sources: ['Yogurt', 'Kefir', 'Fermented vegetables', 'Probiotic supplements'],
    references: [
      {
        title: 'Probiotics for IBS - Cochrane Review',
        url: 'https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD005111.pub4/full'
      }
    ]
  }
];

const dailySuggestions: DailySuggestion[] = [
  {
    id: '1',
    compound: 'Psyllium Husk',
    definition: 'A soluble fiber derived from the seeds of Plantago ovata, commonly used as a bulk-forming laxative.',
    benefits: 'Increases stool bulk, improves consistency, and promotes regular bowel movements',
    foods: ['Psyllium supplements', 'Metamucil', 'Natural psyllium powder'],
    dosage: '5-10g daily with plenty of water',
    references: [
      {
        title: 'Psyllium for constipation - PubMed',
        url: 'https://pubmed.ncbi.nlm.nih.gov/28762696/'
      }
    ]
  },
  {
    id: '2',
    compound: 'Magnesium',
    definition: 'An essential mineral that acts as a natural laxative by drawing water into the intestines.',
    benefits: 'Softens stool, stimulates bowel movements, and relaxes intestinal muscles',
    foods: ['Dark leafy greens', 'Nuts', 'Seeds', 'Whole grains', 'Magnesium supplements'],
    dosage: '200-400mg daily (consult healthcare provider)',
    references: [
      {
        title: 'Magnesium for constipation - NIH',
        url: 'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/'
      }
    ]
  },
  {
    id: '3',
    compound: 'Prebiotics (Inulin)',
    definition: 'Non-digestible fibers that feed beneficial gut bacteria and promote their growth.',
    benefits: 'Improves gut microbiome, increases stool frequency, and enhances overall digestive health',
    foods: ['Chicory root', 'Jerusalem artichokes', 'Garlic', 'Onions', 'Bananas'],
    references: [
      {
        title: 'Prebiotics and digestive health - PubMed',
        url: 'https://pubmed.ncbi.nlm.nih.gov/28914794/'
      }
    ]
  },
  {
    id: '4',
    compound: 'Senna',
    definition: 'A natural stimulant laxative derived from the Senna plant, used for short-term constipation relief.',
    benefits: 'Stimulates intestinal contractions and promotes bowel movements',
    foods: ['Senna tea', 'Senna supplements', 'Herbal laxatives'],
    dosage: 'Follow package instructions - not for long-term use',
    references: [
      {
        title: 'Senna for constipation - Mayo Clinic',
        url: 'https://www.mayoclinic.org/drugs-supplements/senna-oral-route/description/drg-20070905'
      }
    ]
  }
];

export default function DietScreen() {
  const insets = useSafeAreaInsets();
  const [expandedTip, setExpandedTip] = useState<string | null>(null);
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);

  const openLink = async (url: string) => {
    if (!url?.trim() || url.length > 500) return;
    const sanitizedUrl = url.trim();
    
    try {
      const supported = await Linking.canOpenURL(sanitizedUrl);
      if (supported) {
        await Linking.openURL(sanitizedUrl);
      } else {
        if (Platform.OS !== 'web') {
          console.log('Cannot open this link');
        }
      }
    } catch {
      if (Platform.OS !== 'web') {
        console.log('Failed to open link');
      }
    }
  };

  const renderTip = (tip: NutritionalTip) => {
    const isExpanded = expandedTip === tip.id;

    return (
      <View key={tip.id} style={styles.card}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => setExpandedTip(isExpanded ? null : tip.id)}
        >
          <View style={styles.cardTitleContainer}>
            <Leaf size={20} color={COLORS.primary} />
            <Text style={styles.cardTitle}>{tip.title}</Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRight 
              size={20} 
              color={COLORS.gray400} 
              style={isExpanded ? styles.chevronExpanded : styles.chevron}
            />
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.cardContent}>
            <Text style={styles.description}>{tip.description}</Text>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Benefits:</Text>
              {tip.benefits.map((benefit) => (
                <Text key={benefit} style={styles.bulletPoint}>• {benefit}</Text>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Food Sources:</Text>
              <Text style={styles.foodSources}>{tip.sources.join(', ')}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>References:</Text>
              {tip.references.map((ref) => (
                <TouchableOpacity
                  key={ref.title}
                  style={styles.referenceLink}
                  onPress={() => openLink(ref.url)}
                >
                  <ExternalLink size={14} color={COLORS.primary} />
                  <Text style={styles.referenceLinkText}>{ref.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderSuggestion = (suggestion: DailySuggestion) => {
    const isExpanded = expandedSuggestion === suggestion.id;

    return (
      <View key={suggestion.id} style={styles.card}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => setExpandedSuggestion(isExpanded ? null : suggestion.id)}
        >
          <View style={styles.cardTitleContainer}>
            <Apple size={20} color={COLORS.secondary} />
            <Text style={styles.cardTitle}>{suggestion.compound}</Text>
          </View>
          <View style={styles.chevronContainer}>
            <ChevronRight 
              size={20} 
              color={COLORS.gray400} 
              style={isExpanded ? styles.chevronExpanded : styles.chevron}
            />
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.cardContent}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Definition:</Text>
              <Text style={styles.description}>{suggestion.definition}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Benefits:</Text>
              <Text style={styles.description}>{suggestion.benefits}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Food Sources:</Text>
              <Text style={styles.foodSources}>{suggestion.foods.join(', ')}</Text>
            </View>

            {suggestion.dosage && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Suggested Dosage:</Text>
                <Text style={styles.dosage}>{suggestion.dosage}</Text>
              </View>
            )}

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>References:</Text>
              {suggestion.references.map((ref) => (
                <TouchableOpacity
                  key={ref.title}
                  style={styles.referenceLink}
                  onPress={() => openLink(ref.url)}
                >
                  <ExternalLink size={14} color={COLORS.primary} />
                  <Text style={styles.referenceLinkText}>{ref.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.safeContainer, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <CustomHeader />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Daily Suggestions Section */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderContainer}>
              <Calendar size={24} color={COLORS.secondary} />
              <Text style={styles.sectionHeader}>Today&apos;s Suggestions</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Compounds and foods to include in your meals today for better digestive health
            </Text>
            
            {dailySuggestions.map(renderSuggestion)}
          </View>

          {/* Nutritional Tips Section */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderContainer}>
              <Lightbulb size={24} color={COLORS.primary} />
              <Text style={styles.sectionHeader}>Nutritional Tips</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Evidence-based nutritional advice for managing constipation and IBS
            </Text>
            
            {nutritionalTips.map(renderTip)}
          </View>

          {/* Disclaimer */}
          <View style={styles.disclaimer}>
            <Info size={16} color={COLORS.warning} />
            <Text style={styles.disclaimerText}>
              This information is for educational purposes only. Always consult with a healthcare 
              professional before making significant dietary changes or starting new supplements.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
  },
  sectionContainer: {
    marginBottom: 32,
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionHeader: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: COLORS.gray600,
    marginBottom: 16,
    lineHeight: 22,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  chevronContainer: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: {
    transform: [{ rotate: '0deg' }]
  },
  chevronExpanded: {
    transform: [{ rotate: '90deg' }]
  },
  cardContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: COLORS.gray700,
    lineHeight: 22,
  },
  bulletPoint: {
    fontSize: 15,
    color: COLORS.gray700,
    marginBottom: 4,
    lineHeight: 20,
  },
  foodSources: {
    fontSize: 15,
    color: COLORS.gray700,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  dosage: {
    fontSize: 15,
    color: COLORS.secondary,
    fontWeight: '500',
    lineHeight: 20,
  },
  referenceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  referenceLinkText: {
    fontSize: 14,
    color: COLORS.primary,
    marginLeft: 6,
    textDecorationLine: 'underline',
    flex: 1,
  },
  disclaimer: {
    flexDirection: 'row',
    backgroundColor: COLORS.warning + '20',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    marginBottom: 32,
  },
  disclaimerText: {
    fontSize: 14,
    color: COLORS.gray700,
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
});