import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  Platform,
  Pressable,
} from 'react-native';
import { MoreVertical, Edit3, Trash2, X } from 'lucide-react-native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';

interface LogActionsMenuProps {
  onEdit: () => void;
  onDelete: () => void;
  isDeleting?: boolean;
}

export default function LogActionsMenu({ onEdit, onDelete, isDeleting = false }: LogActionsMenuProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const handleEdit = () => {
    setIsMenuVisible(false);
    onEdit();
  };

  const handleDelete = () => {
    setIsMenuVisible(false);
    
    if (Platform.OS !== 'web') {
      Alert.alert(
        'Delete Movement',
        'Are you sure you want to delete this movement? This action cannot be undone.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: onDelete,
          },
        ]
      );
    } else {
      // For web, show a simple confirmation
      if (window.confirm('Are you sure you want to delete this movement? This action cannot be undone.')) {
        onDelete();
      }
    }
  };

  const closeMenu = () => {
    setIsMenuVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.menuButton, isDeleting && styles.menuButtonDisabled]}
        onPress={() => setIsMenuVisible(true)}
        activeOpacity={0.7}
        disabled={isDeleting}
        testID="log-actions-menu-button"
      >
        <MoreVertical size={18} color={isDeleting ? COLORS.textTertiary : COLORS.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={isMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable style={styles.modalOverlay} onPress={closeMenu}>
          <View style={styles.menuContainer}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleEdit}
              activeOpacity={0.7}
              testID="edit-movement-button"
            >
              <Edit3 size={18} color={COLORS.primary} />
              <Text style={styles.menuItemText}>Edit</Text>
            </TouchableOpacity>
            
            <View style={styles.menuSeparator} />
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleDelete}
              activeOpacity={0.7}
              testID="delete-movement-button"
            >
              <Trash2 size={18} color={COLORS.error} />
              <Text style={[styles.menuItemText, styles.deleteText]}>Delete</Text>
            </TouchableOpacity>
            
            <View style={styles.menuSeparator} />
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={closeMenu}
              activeOpacity={0.7}
              testID="cancel-menu-button"
            >
              <X size={18} color={COLORS.textSecondary} />
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButtonDisabled: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    paddingVertical: SPACING.sm,
    minWidth: 160,
    ...SHADOWS.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  menuItemText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
  },
  deleteText: {
    color: COLORS.error,
  },
  menuSeparator: {
    height: 1,
    backgroundColor: COLORS.gray100,
    marginHorizontal: SPACING.lg,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  cancelText: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
});