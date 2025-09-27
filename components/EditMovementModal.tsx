import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Platform,
  Pressable,
} from 'react-native';
import { X, Save, Clock } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';
import { CreateBowelMovementInput } from '@/types/bowel-movement';

interface LocalBowelMovement {
  id: string;
  timestamp: Date;
  success: boolean;
  strainLevel: number;
  bristolType?: number;
  duration?: number;
  notes?: string;
}

interface EditMovementModalProps {
  visible: boolean;
  movement: LocalBowelMovement | null;
  onClose: () => void;
  onSave: (id: string, updates: Partial<CreateBowelMovementInput>) => Promise<void>;
  isSaving?: boolean;
}

export default function EditMovementModal({
  visible,
  movement,
  onClose,
  onSave,
  isSaving = false,
}: EditMovementModalProps) {
  const [success, setSuccess] = useState(true);
  const [strainLevel, setStrainLevel] = useState(3);
  const [bristolType, setBristolType] = useState<number | undefined>(undefined);
  const [duration, setDuration] = useState<string>('');
  const [notes, setNotes] = useState('');

  // Initialize form with movement data when modal opens
  useEffect(() => {
    if (movement && visible) {
      setSuccess(movement.success);
      setStrainLevel(movement.strainLevel);
      setBristolType(movement.bristolType);
      setDuration(movement.duration ? movement.duration.toString() : '');
      setNotes(movement.notes || '');
    }
  }, [movement, visible]);

  const handleSave = async () => {
    if (!movement) return;

    try {
      const updates: Partial<CreateBowelMovementInput> = {
        success,
        strain_level: strainLevel,
        bristol_type: bristolType,
        duration_minutes: duration ? parseInt(duration, 10) : undefined,
        notes: notes.trim() || undefined,
      };

      await onSave(movement.id, updates);
      onClose();
    } catch (error) {
      console.error('Error updating movement:', error);
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to update movement. Please try again.');
      }
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStrainEmoji = (level: number) => {
    const emojis = ['', '😌', '🙂', '😐', '😰', '😫'];
    return emojis[level] || '😐';
  };

  const getBristolEmoji = (type?: number) => {
    if (!type) return '❓';
    const emojis = ['', '🟤', '🟫', '🤎', '🟫', '🤎', '🟫', '💧'];
    return emojis[type] || '❓';
  };

  if (!movement) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.7}
            testID="close-edit-modal"
          >
            <X size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
          
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Edit Movement</Text>
            <View style={styles.timestampContainer}>
              <Clock size={16} color={COLORS.textSecondary} />
              <Text style={styles.timestampText}>
                {formatDate(movement.timestamp)} at {formatTime(movement.timestamp)}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
            onPress={handleSave}
            activeOpacity={0.7}
            disabled={isSaving}
            testID="save-movement-button"
          >
            <Save size={20} color={COLORS.white} />
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Success Status */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Status</Text>
            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  success && styles.optionButtonSelected,
                ]}
                onPress={() => setSuccess(true)}
                activeOpacity={0.7}
                testID="success-true-button"
              >
                <Text style={[
                  styles.optionText,
                  success && styles.optionTextSelected,
                ]}>
                  ✅ Successful
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  !success && styles.optionButtonSelected,
                ]}
                onPress={() => setSuccess(false)}
                activeOpacity={0.7}
                testID="success-false-button"
              >
                <Text style={[
                  styles.optionText,
                  !success && styles.optionTextSelected,
                ]}>
                  ❌ Unsuccessful
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Strain Level */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Strain Level</Text>
            <View style={styles.strainContainer}>
              {[1, 2, 3, 4, 5].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.strainButton,
                    strainLevel === level && styles.strainButtonSelected,
                  ]}
                  onPress={() => setStrainLevel(level)}
                  activeOpacity={0.7}
                  testID={`strain-level-${level}`}
                >
                  <Text style={styles.strainEmoji}>{getStrainEmoji(level)}</Text>
                  <Text style={[
                    styles.strainText,
                    strainLevel === level && styles.strainTextSelected,
                  ]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bristol Type */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bristol Type (Optional)</Text>
            <View style={styles.bristolContainer}>
              <TouchableOpacity
                style={[
                  styles.bristolButton,
                  !bristolType && styles.bristolButtonSelected,
                ]}
                onPress={() => setBristolType(undefined)}
                activeOpacity={0.7}
                testID="bristol-type-none"
              >
                <Text style={styles.bristolEmoji}>❓</Text>
                <Text style={[
                  styles.bristolText,
                  !bristolType && styles.bristolTextSelected,
                ]}>
                  None
                </Text>
              </TouchableOpacity>
              
              {[1, 2, 3, 4, 5, 6, 7].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.bristolButton,
                    bristolType === type && styles.bristolButtonSelected,
                  ]}
                  onPress={() => setBristolType(type)}
                  activeOpacity={0.7}
                  testID={`bristol-type-${type}`}
                >
                  <Text style={styles.bristolEmoji}>{getBristolEmoji(type)}</Text>
                  <Text style={[
                    styles.bristolText,
                    bristolType === type && styles.bristolTextSelected,
                  ]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Duration */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Duration (Optional)</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.durationInput}
                value={duration}
                onChangeText={setDuration}
                placeholder="Enter duration"
                keyboardType="numeric"
                maxLength={3}
                testID="duration-input"
              />
              <Text style={styles.inputSuffix}>minutes</Text>
            </View>
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes (Optional)</Text>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any additional notes..."
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
              testID="notes-input"
            />
            <Text style={styles.characterCount}>{notes.length}/500</Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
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
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  timestampText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.xs,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  section: {
    marginVertical: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  optionButton: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  optionButtonSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  optionText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  optionTextSelected: {
    color: COLORS.primary,
  },
  strainContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  strainButton: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  strainButtonSelected: {
    borderColor: COLORS.secondary,
    backgroundColor: COLORS.secondary + '10',
  },
  strainEmoji: {
    fontSize: 20,
  },
  strainText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  strainTextSelected: {
    color: COLORS.secondary,
  },
  bristolContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  bristolButton: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    gap: SPACING.xs,
    minWidth: 60,
  },
  bristolButtonSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accent + '10',
  },
  bristolEmoji: {
    fontSize: 16,
  },
  bristolText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  bristolTextSelected: {
    color: COLORS.accent,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  durationInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.xs,
  },
  inputSuffix: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  notesInput: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.gray200,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textPrimary,
    minHeight: 100,
  },
  characterCount: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textTertiary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
});