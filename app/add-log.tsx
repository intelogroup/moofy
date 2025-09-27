import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  Alert,
  Platform,
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  X, 
  Save, 
  Clock,
  MessageSquare,
  CheckCircle,
  XCircle
} from 'lucide-react-native';
import { router } from 'expo-router';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';
import { useBowelMovements } from '@/providers/bowel-movement-provider';

const STRAIN_LEVELS = [
  { level: 1, emoji: '😌', label: 'Very Easy', color: COLORS.strain[1] },
  { level: 2, emoji: '🙂', label: 'Easy', color: COLORS.strain[2] },
  { level: 3, emoji: '😐', label: 'Moderate', color: COLORS.strain[3] },
  { level: 4, emoji: '😰', label: 'Difficult', color: COLORS.strain[4] },
  { level: 5, emoji: '😫', label: 'Very Difficult', color: COLORS.strain[5] },
];

const BRISTOL_TYPES = [
  { 
    type: 1, 
    description: 'Separate hard lumps (hard to pass)', 
    color: '#8B4513', 
    imageUrl: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/tlwrhh8jcef3tha95n7kj'
  },
  { 
    type: 2, 
    description: 'Lumpy, hard, sausage-shaped', 
    color: '#A0522D', 
    imageUrl: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/v5ain4ok1kgogh23pb8zt'
  },
  { 
    type: 3, 
    description: 'Sausage-shaped with cracks on surface', 
    color: '#B8860B', 
    imageUrl: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/rko0pqn0nry5a883x4unr'
  },
  { 
    type: 4, 
    description: 'Smooth, soft sausage or snake-like', 
    color: '#CD853F', 
    imageUrl: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/n84wppu4b2q6gz8lrvfot'
  },
  { 
    type: 5, 
    description: 'Soft blobs with clear-cut edges', 
    color: '#DAA520', 
    imageUrl: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/jlszlonbuorlh2wkbfx52'
  },
  { 
    type: 6, 
    description: 'Fluffy pieces with ragged edges, mushy', 
    color: '#D2B48C', 
    imageUrl: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/uwfynjq0s48ko0zwmqe2p'
  },
  { 
    type: 7, 
    description: 'Entirely liquid, watery, no solid pieces', 
    color: '#F4A460', 
    imageUrl: 'https://pub-e001eb4506b145aa938b5d3badbff6a5.r2.dev/attachments/o1kdruw8mbbo224vlknk9'
  },
];

// Function to render the Bristol stool image
const renderBristolImage = (imageUrl: string) => {
  return (
    <View style={styles.bristolShapeContainer}>
      <Image 
        source={{ uri: imageUrl }} 
        style={styles.bristolImage} 
        resizeMode="contain"
      />
    </View>
  );
};

export default function AddLogScreen() {
  const insets = useSafeAreaInsets();
  const { addMovement } = useBowelMovements();
  const [successful, setSuccessful] = useState<boolean>(true);
  const [strainLevel, setStrainLevel] = useState<number>(3);
  const [bristolType, setBristolType] = useState<number | null>(null);
  const [duration, setDuration] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const handleSave = async () => {
    if (isSaving) return;
    
    setIsSaving(true);
    console.log('Saving bowel movement to Supabase...');
    
    try {
      const movementData = {
        success: successful,
        strain_level: strainLevel,
        bristol_type: bristolType || undefined,
        duration_minutes: duration ? parseInt(duration) : undefined,
        notes: notes.trim() || undefined,
      };
      
      console.log('Movement data to save:', movementData);
      await addMovement(movementData);
      console.log('Movement saved successfully!');

      if (Platform.OS !== 'web') {
        Alert.alert(
          'Success!',
          'Your bowel movement has been logged successfully.',
          [
            {
              text: 'OK',
              onPress: () => router.back(),
            },
          ]
        );
      } else {
        router.back();
      }
    } catch (error) {
      console.error('Error saving movement:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error details:', errorMessage);
      
      if (Platform.OS !== 'web') {
        Alert.alert(
          'Error',
          `Failed to save your log: ${errorMessage}`,
          [
            {
              text: 'OK',
            },
          ]
        );
      } else {
        // For web, show console error
        console.error('Error saving bowel movement:', errorMessage);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={handleCancel}
          activeOpacity={0.7}
        >
          <X size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Log Movement</Text>
        <TouchableOpacity 
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          activeOpacity={0.7}
          disabled={isSaving}
        >
          <Save size={24} color={isSaving ? COLORS.textTertiary : COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Success Toggle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Success</Text>
          <View style={styles.successToggle}>
            <TouchableOpacity
              style={[
                styles.successOption,
                successful && styles.successOptionActive,
              ]}
              onPress={() => setSuccessful(true)}
              activeOpacity={0.7}
            >
              <CheckCircle 
                size={24} 
                color={successful ? COLORS.white : COLORS.success} 
              />
              <Text style={[
                styles.successOptionText,
                successful && styles.successOptionTextActive,
              ]}>
                Successful
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.successOption,
                !successful && styles.successOptionActive,
                !successful && styles.unsuccessfulActive,
              ]}
              onPress={() => setSuccessful(false)}
              activeOpacity={0.7}
            >
              <XCircle 
                size={24} 
                color={!successful ? COLORS.white : COLORS.error} 
              />
              <Text style={[
                styles.successOptionText,
                !successful && styles.successOptionTextActive,
              ]}>
                Unsuccessful
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Strain Level */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Strain Level</Text>
          <View style={styles.strainContainer}>
            {STRAIN_LEVELS.map((strain) => (
              <TouchableOpacity
                key={strain.level}
                style={[
                  styles.strainOption,
                  strainLevel === strain.level && styles.strainOptionActive,
                  { borderColor: strain.color },
                  strainLevel === strain.level && { backgroundColor: strain.color },
                ]}
                onPress={() => setStrainLevel(strain.level)}
                activeOpacity={0.7}
              >
                <Text style={styles.strainEmoji}>{strain.emoji}</Text>
                <Text style={[
                  styles.strainLabel,
                  strainLevel === strain.level && styles.strainLabelActive,
                ]}>
                  {strain.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bristol Stool Chart */}
        {successful && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bristol Stool Type (Optional)</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.bristolScroll}
              contentContainerStyle={styles.bristolContainer}
            >
              {BRISTOL_TYPES.map((bristol) => (
                <TouchableOpacity
                  key={bristol.type}
                  style={[
                    styles.bristolOption,
                    bristolType === bristol.type && styles.bristolOptionActive,
                  ]}
                  onPress={() => setBristolType(bristol.type)}
                  activeOpacity={0.7}
                >
                  <View style={styles.bristolImageContainer}>  
                    {renderBristolImage(bristol.imageUrl)}
                  </View>
                  <Text style={styles.bristolType}>Type {bristol.type}</Text>
                  <Text style={styles.bristolDescription}>{bristol.description}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Duration */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Duration (Optional)</Text>
          <View style={styles.durationContainer}>
            <View style={styles.durationIcon}>
              <Clock size={20} color={COLORS.primary} />
            </View>
            <TextInput
              style={styles.durationInput}
              value={duration}
              onChangeText={setDuration}
              placeholder="Enter duration in minutes"
              placeholderTextColor={COLORS.textTertiary}
              keyboardType="numeric"
            />
            <Text style={styles.durationUnit}>min</Text>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes (Optional)</Text>
          <View style={styles.notesContainer}>
            <View style={styles.notesIcon}>
              <MessageSquare size={20} color={COLORS.secondary} />
            </View>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any additional notes..."
              placeholderTextColor={COLORS.textTertiary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity 
          style={[styles.saveButtonLarge, isSaving && styles.saveButtonLargeDisabled]}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={isSaving}
        >
          <Save size={24} color={COLORS.white} />
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save Log Entry'}
          </Text>
        </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.white,
    ...SHADOWS.sm,
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSecondary,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSizes['2xl'],
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
  },
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSecondary,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: SPACING['2xl'],
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    marginHorizontal: SPACING.xl,
  },
  successToggle: {
    flexDirection: 'row',
    marginHorizontal: SPACING.xl,
    gap: SPACING.md,
  },
  successOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  successOptionActive: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  unsuccessfulActive: {
    backgroundColor: COLORS.error,
    borderColor: COLORS.error,
  },
  successOptionText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  successOptionTextActive: {
    color: COLORS.white,
  },
  strainContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: SPACING.xl,
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  strainOption: {
    width: '18%',
    flexDirection: 'column',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    gap: SPACING.xs,
    ...SHADOWS.sm,
  },
  strainOptionActive: {
    borderWidth: 2,
  },
  strainEmoji: {
    fontSize: 24,
  },
  strainLabel: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  strainLabelActive: {
    color: COLORS.white,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
  },
  bristolScroll: {
    marginLeft: SPACING.xl,
  },
  bristolContainer: {
    paddingRight: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  bristolOption: {
    width: 160,
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    ...SHADOWS.sm,
    marginRight: SPACING.md,
    height: 200,
  },
  bristolOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  bristolImageContainer: {
    width: 120,
    height: 80,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  bristolImage: {
    width: '100%',
    height: '100%',
  },
  bristolShapeContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },

  bristolType: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  bristolDescription: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeights.tight * TYPOGRAPHY.fontSizes.xs,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.sm,
  },
  durationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
  },
  durationUnit: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.sm,
  },
  notesIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  notesInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.sm,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  saveButtonLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    gap: SPACING.sm,
    ...SHADOWS.md,
    marginBottom: SPACING['3xl'],
  },
  saveButtonText: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.white,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonLargeDisabled: {
    opacity: 0.7,
    backgroundColor: COLORS.gray400,
  },
});