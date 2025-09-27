import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Plus, Activity, Calendar, TrendingUp, Flame, Clock, MessageSquare } from 'lucide-react-native';
import { router } from 'expo-router';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';
import CustomHeader from '@/components/CustomHeader';
import SupabaseStatus from '@/components/SupabaseStatus';
import LogActionsMenu from '@/components/LogActionsMenu';
import EditMovementModal from '@/components/EditMovementModal';
import { useBowelMovements } from '@/providers/bowel-movement-provider';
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

export default function HomeScreen() {
  const {
    getTodayMovements,
    getWeeklyAverage,
    getStreak,
    getDaysSinceLastMovement,
    isLoading,
    deleteMovement,
    updateMovement
  } = useBowelMovements();

  const [editingMovement, setEditingMovement] = useState<LocalBowelMovement | null>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [deletingMovementId, setDeletingMovementId] = useState<string | null>(null);
  const [updatingMovementId, setUpdatingMovementId] = useState<string | null>(null);

  const handleAddLog = () => {
    router.push('/add-log');
  };

  const handleEditMovement = (movement: LocalBowelMovement) => {
    console.log('Opening edit modal for movement:', movement.id);
    setEditingMovement(movement);
    setIsEditModalVisible(true);
  };

  const handleDeleteMovement = async (movementId: string) => {
    try {
      console.log('Deleting movement:', movementId);
      setDeletingMovementId(movementId);
      await deleteMovement(movementId);
      console.log('Movement deleted successfully');
    } catch (error) {
      console.error('Error deleting movement:', error);
    } finally {
      setDeletingMovementId(null);
    }
  };

  const handleUpdateMovement = async (id: string, updates: Partial<CreateBowelMovementInput>) => {
    try {
      console.log('Updating movement:', id, updates);
      setUpdatingMovementId(id);
      await updateMovement(id, updates);
      console.log('Movement updated successfully');
    } catch (error) {
      console.error('Error updating movement:', error);
      throw error; // Re-throw to let the modal handle the error
    } finally {
      setUpdatingMovementId(null);
    }
  };

  const handleCloseEditModal = () => {
    setIsEditModalVisible(false);
    setEditingMovement(null);
  };

  const todayMovements = getTodayMovements();
  const weeklyAverage = getWeeklyAverage();
  const streak = getStreak();
  const daysSinceLastMovement = getDaysSinceLastMovement();

  const formatLastMovement = () => {
    if (daysSinceLastMovement === -1) return '-';
    if (daysSinceLastMovement === 0) return 'Today';
    if (daysSinceLastMovement === 1) return '1 day';
    return `${daysSinceLastMovement} days`;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getStrainEmoji = (level: number) => {
    const emojis = ['', '😌', '🙂', '😐', '😰', '😫'];
    return emojis[level] || '😐';
  };

  return (
    <View style={styles.container}>
      <CustomHeader />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Good morning!</Text>
          <Text style={styles.subtitle}>How are you feeling today?</Text>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={[styles.statCard, styles.statCardPrimary]}>
              <Activity size={20} color={COLORS.white} />
              <Text style={styles.statNumber}>{todayMovements.length}</Text>
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <View style={styles.statCard}>
              <Calendar size={20} color={COLORS.primary} />
              <Text style={[styles.statNumber, styles.statNumberSecondary]}>{formatLastMovement()}</Text>
              <Text style={[styles.statLabel, styles.statLabelSecondary]}>Last</Text>
            </View>
            <View style={styles.statCard}>
              <TrendingUp size={20} color={COLORS.secondary} />
              <Text style={[styles.statNumber, styles.statNumberSecondary]}>{weeklyAverage}</Text>
              <Text style={[styles.statLabel, styles.statLabelSecondary]}>Weekly</Text>
            </View>
            <View style={styles.statCard}>
              <Flame size={20} color={COLORS.accent} />
              <Text style={[styles.statNumber, styles.statNumberSecondary]}>{streak}</Text>
              <Text style={[styles.statLabel, styles.statLabelSecondary]}>Streak</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={handleAddLog} activeOpacity={0.8}>
          <Plus size={24} color={COLORS.white} />
          <Text style={styles.addButtonText}>Log Movement</Text>
        </TouchableOpacity>

        <View style={styles.todaySection}>
          <Text style={styles.sectionTitle}>Today&apos;s Logs</Text>
          {todayMovements.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No movements logged today</Text>
              <Text style={styles.emptyStateSubtext}>Tap &quot;Log Movement&quot; to get started</Text>
            </View>
          ) : (
            <View style={styles.logsContainer}>
              {todayMovements.map((movement) => (
                <View key={movement.id} style={styles.logCard}>
                  <View style={styles.logHeader}>
                    <View style={styles.logTime}>
                      <Clock size={16} color={COLORS.primary} />
                      <Text style={styles.logTimeText}>{formatTime(movement.timestamp)}</Text>
                    </View>
                    <View style={styles.logHeaderRight}>
                      <View style={styles.logStrain}>
                        <Text style={styles.strainEmoji}>{getStrainEmoji(movement.strainLevel)}</Text>
                        <Text style={styles.strainText}>Level {movement.strainLevel}</Text>
                      </View>
                      <LogActionsMenu
                        onEdit={() => handleEditMovement(movement)}
                        onDelete={() => handleDeleteMovement(movement.id)}
                        isDeleting={deletingMovementId === movement.id}
                      />
                    </View>
                  </View>
                  {movement.notes && (
                    <View style={styles.logNotes}>
                      <MessageSquare size={14} color={COLORS.textSecondary} />
                      <Text style={styles.logNotesText} numberOfLines={2}>{movement.notes}</Text>
                    </View>
                  )}
                  {movement.duration && (
                    <Text style={styles.logDuration}>{movement.duration} min</Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Health Tip</Text>
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Text style={styles.tipEmoji}>💧</Text>
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Stay Hydrated</Text>
              <Text style={styles.tipText}>
                Drinking plenty of water helps maintain healthy digestion and regular bowel movements.
              </Text>
            </View>
          </View>
        </View>
        
        {/* Supabase Status - for verification purposes */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Database Status</Text>
          <SupabaseStatus />
        </View>
      </ScrollView>

      {/* Edit Movement Modal */}
      <EditMovementModal
        visible={isEditModalVisible}
        movement={editingMovement}
        onClose={handleCloseEditModal}
        onSave={handleUpdateMovement}
        isSaving={updatingMovementId === editingMovement?.id}
      />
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
    paddingBottom: SPACING['2xl'],
  },
  greeting: {
    fontSize: TYPOGRAPHY.fontSizes['3xl'],
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    color: COLORS.textSecondary,
  },
  statsContainer: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING['2xl'],
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.sm,
    alignItems: 'center',
    ...SHADOWS.sm,
    minHeight: 85,
    justifyContent: 'center',
  },
  statCardPrimary: {
    backgroundColor: COLORS.primary,
    borderWidth: 0,
  },
  statNumber: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.white,
    marginTop: SPACING.xs,
    marginBottom: 2,
  },
  statNumberSecondary: {
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.white,
    textAlign: 'center',
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  statLabelSecondary: {
    color: COLORS.textSecondary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    marginHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    gap: SPACING.sm,
    ...SHADOWS.md,
    marginBottom: SPACING['2xl'],
  },
  addButtonText: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.white,
  },
  todaySection: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING['2xl'],
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
  },
  emptyState: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING['2xl'],
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  emptyStateText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  emptyStateSubtext: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
  },
  tipsSection: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING['2xl'],
  },
  tipCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    ...SHADOWS.sm,
  },
  tipIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.accent + '10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipEmoji: {
    fontSize: 20,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  tipText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.sm,
  },
  logsContainer: {
    gap: SPACING.md,
  },
  logCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.sm,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  logHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  logTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  logTimeText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  logStrain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  strainEmoji: {
    fontSize: 18,
  },
  strainText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  logNotes: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  logNotesText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeights.normal * TYPOGRAPHY.fontSizes.sm,
  },
  logDuration: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.textTertiary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    alignSelf: 'flex-end',
  },
});