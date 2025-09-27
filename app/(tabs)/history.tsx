import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Alert,
  Platform
} from 'react-native';
import { 
  Clock, 
  MessageSquare, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  Calendar,
  Activity
} from 'lucide-react-native';
import { useBowelMovements } from '@/providers/bowel-movement-provider';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';
import CustomHeader from '@/components/CustomHeader';
import LogActionsMenu from '@/components/LogActionsMenu';
import EditMovementModal from '@/components/EditMovementModal';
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

interface DayGroup {
  date: string;
  dateObj: Date;
  movements: LocalBowelMovement[];
  isExpanded: boolean;
}

export default function HistoryScreen() {
  const { movements, deleteMovement, updateMovement } = useBowelMovements();
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());
  const [editingMovement, setEditingMovement] = useState<LocalBowelMovement | null>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [deletingMovementId, setDeletingMovementId] = useState<string | null>(null);
  const [updatingMovementId, setUpdatingMovementId] = useState<string | null>(null);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const getStrainEmoji = (level: number) => {
    const emojis = ['', '😌', '🙂', '😐', '😰', '😫'];
    return emojis[level] || '😐';
  };

  const getBristolEmoji = (type?: number) => {
    if (!type) return null;
    const emojis = ['', '🟤', '🟫', '🤎', '🟫', '🤎', '🟫', '💧'];
    return emojis[type] || null;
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

  const toggleDayExpansion = (dateKey: string) => {
    const newExpanded = new Set(expandedDays);
    if (newExpanded.has(dateKey)) {
      newExpanded.delete(dateKey);
    } else {
      newExpanded.add(dateKey);
    }
    setExpandedDays(newExpanded);
  };

  // Group movements by day
  const groupedMovements = movements.reduce((groups: { [key: string]: DayGroup }, movement) => {
    const dateKey = movement.timestamp.toDateString();
    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: dateKey,
        dateObj: new Date(movement.timestamp),
        movements: [],
        isExpanded: expandedDays.has(dateKey),
      };
    }
    groups[dateKey].movements.push(movement);
    return groups;
  }, {});

  const sortedDays = Object.values(groupedMovements).sort(
    (a, b) => b.dateObj.getTime() - a.dateObj.getTime()
  );

  if (movements.length === 0) {
    return (
      <View style={styles.container}>
        <CustomHeader />
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Calendar size={48} color={COLORS.textTertiary} />
          </View>
          <Text style={styles.emptyTitle}>No History Yet</Text>
          <Text style={styles.emptySubtitle}>
            Start logging your bowel movements to see your history here.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>History</Text>
          <Text style={styles.subtitle}>
            {movements.length} movement{movements.length !== 1 ? 's' : ''} logged
          </Text>
        </View>

        <View style={styles.historyContainer}>
          {sortedDays.map((dayGroup) => {
            const isExpanded = expandedDays.has(dayGroup.date);
            return (
              <View key={dayGroup.date} style={styles.dayGroup}>
                <TouchableOpacity
                  style={styles.dayHeader}
                  onPress={() => toggleDayExpansion(dayGroup.date)}
                  activeOpacity={0.7}
                >
                  <View style={styles.dayHeaderLeft}>
                    <Text style={styles.dayTitle}>{formatDate(dayGroup.dateObj)}</Text>
                    <Text style={styles.dayCount}>
                      {dayGroup.movements.length} movement{dayGroup.movements.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  <View style={styles.dayHeaderRight}>
                    {isExpanded ? (
                      <ChevronUp size={20} color={COLORS.textSecondary} />
                    ) : (
                      <ChevronDown size={20} color={COLORS.textSecondary} />
                    )}
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.movementsContainer}>
                    {dayGroup.movements.map((movement) => (
                      <View key={movement.id} style={styles.movementCard}>
                        <View style={styles.movementHeader}>
                          <View style={styles.movementTime}>
                            <Clock size={16} color={COLORS.primary} />
                            <Text style={styles.movementTimeText}>
                              {formatTime(movement.timestamp)}
                            </Text>
                          </View>
                          <LogActionsMenu
                            onEdit={() => handleEditMovement(movement)}
                            onDelete={() => handleDeleteMovement(movement.id)}
                            isDeleting={deletingMovementId === movement.id}
                          />
                        </View>

                        <View style={styles.movementDetails}>
                          <View style={styles.movementDetail}>
                            <Text style={styles.detailLabel}>Status:</Text>
                            <Text style={[
                              styles.detailValue,
                              { color: movement.success ? COLORS.success : COLORS.error }
                            ]}>
                              {movement.success ? 'Successful' : 'Unsuccessful'}
                            </Text>
                          </View>

                          <View style={styles.movementDetail}>
                            <Text style={styles.detailLabel}>Strain:</Text>
                            <View style={styles.strainInfo}>
                              <Text style={styles.strainEmoji}>
                                {getStrainEmoji(movement.strainLevel)}
                              </Text>
                              <Text style={styles.detailValue}>Level {movement.strainLevel}</Text>
                            </View>
                          </View>

                          {movement.bristolType && (
                            <View style={styles.movementDetail}>
                              <Text style={styles.detailLabel}>Bristol Type:</Text>
                              <View style={styles.bristolInfo}>
                                <Text style={styles.bristolEmoji}>
                                  {getBristolEmoji(movement.bristolType)}
                                </Text>
                                <Text style={styles.detailValue}>Type {movement.bristolType}</Text>
                              </View>
                            </View>
                          )}

                          {movement.duration && (
                            <View style={styles.movementDetail}>
                              <Text style={styles.detailLabel}>Duration:</Text>
                              <Text style={styles.detailValue}>{movement.duration} min</Text>
                            </View>
                          )}
                        </View>

                        {movement.notes && (
                          <View style={styles.notesSection}>
                            <View style={styles.notesHeader}>
                              <MessageSquare size={14} color={COLORS.textSecondary} />
                              <Text style={styles.notesLabel}>Notes</Text>
                            </View>
                            <Text style={styles.notesText}>{movement.notes}</Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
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
    paddingBottom: SPACING.lg,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSizes['2xl'],
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.base,
  },
  historyContainer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING['2xl'],
  },
  dayGroup: {
    marginBottom: SPACING.lg,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.sm,
  },
  dayHeaderLeft: {
    flex: 1,
  },
  dayTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  dayCount: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
  },
  dayHeaderRight: {
    marginLeft: SPACING.md,
  },
  movementsContainer: {
    marginTop: SPACING.sm,
    gap: SPACING.sm,
  },
  movementCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginLeft: SPACING.md,
    ...SHADOWS.sm,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.secondary,
  },
  movementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  movementTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  movementTimeText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },

  movementDetails: {
    gap: SPACING.sm,
  },
  movementDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  detailValue: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textPrimary,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
  },
  strainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  strainEmoji: {
    fontSize: 16,
  },
  bristolInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  bristolEmoji: {
    fontSize: 16,
  },
  notesSection: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray100,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  notesLabel: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
  },
  notesText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textPrimary,
    lineHeight: TYPOGRAPHY.lineHeights.normal * TYPOGRAPHY.fontSizes.sm,
  },
});