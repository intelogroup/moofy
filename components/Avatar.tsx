import React, { useState, useEffect, useCallback } from 'react';
import { View, TouchableOpacity, Image, StyleSheet, Alert, Platform } from 'react-native';
import { User, Camera, Loader } from 'lucide-react-native';
import { avatarService, AvatarOptions } from '@/lib/avatar-service';
import { useAuth } from '@/providers/auth-provider';
import { COLORS, SHADOWS } from '@/constants/theme';

interface AvatarProps {
  size?: number;
  showCamera?: boolean;
  onAvatarUpdate?: (url: string | null) => void;
  style?: any;
  testID?: string;
}

export default function Avatar({ 
  size = 100, 
  showCamera = false, 
  onAvatarUpdate, 
  style,
  testID 
}: AvatarProps) {
  const { user } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const loadUserAvatar = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const url = await avatarService.getUserAvatar(user.id);
      setAvatarUrl(url);
      setImageError(false);
    } catch (error) {
      console.error('Error loading avatar:', error);
      setAvatarUrl(null);
    }
  }, [user?.id]);

  useEffect(() => {
    loadUserAvatar();
  }, [loadUserAvatar]);

  const handleAvatarPress = () => {
    if (!showCamera || !user?.id) return;

    if (Platform.OS === 'web') {
      // For web, directly show options or use a custom modal
      handleImagePicker('library');
    } else {
      Alert.alert(
        'Update Avatar',
        'Choose how you want to update your profile picture',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Take Photo', onPress: () => handleImagePicker('camera') },
          { text: 'Choose from Library', onPress: () => handleImagePicker('library') },
          ...(avatarUrl ? [{ text: 'Remove Photo', onPress: handleRemoveAvatar, style: 'destructive' as const }] : []),
        ]
      );
    }
  };

  const handleImagePicker = async (source: 'camera' | 'library') => {
    if (!user?.id) return;

    setLoading(true);
    
    try {
      const options: AvatarOptions = {
        quality: 0.8,
        size: 200,
        format: 'jpeg',
      };

      let result;
      if (source === 'camera') {
        result = await avatarService.pickImageFromCamera(options);
      } else {
        result = await avatarService.pickImageFromLibrary(options);
      }

      if (!result || result.canceled || !result.assets?.[0]) {
        setLoading(false);
        return;
      }

      const imageUri = result.assets[0].uri;
      const uploadResult = await avatarService.uploadAvatar(imageUri, user.id, options);

      if (uploadResult.success && uploadResult.url) {
        setAvatarUrl(uploadResult.url);
        setImageError(false);
        onAvatarUpdate?.(uploadResult.url);
        
        if (Platform.OS !== 'web') {
          Alert.alert('Success', 'Avatar updated successfully!');
        }
      } else {
        if (Platform.OS !== 'web') {
          Alert.alert('Error', uploadResult.error || 'Failed to update avatar');
        } else {
          console.error('Avatar upload failed:', uploadResult.error);
        }
      }
    } catch (error) {
      console.error('Error updating avatar:', error);
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to update avatar. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!user?.id) return;

    setLoading(true);
    
    try {
      const success = await avatarService.deleteAvatar(user.id);
      
      if (success) {
        setAvatarUrl(null);
        setImageError(false);
        onAvatarUpdate?.(null);
        
        if (Platform.OS !== 'web') {
          Alert.alert('Success', 'Avatar removed successfully!');
        }
      } else {
        if (Platform.OS !== 'web') {
          Alert.alert('Error', 'Failed to remove avatar');
        } else {
          console.error('Failed to remove avatar');
        }
      }
    } catch (error) {
      console.error('Error removing avatar:', error);
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to remove avatar. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = () => {
    setImageError(true);
    setAvatarUrl(null);
  };

  const avatarSize = size;
  const cameraSize = Math.max(24, size * 0.3);
  const iconSize = Math.max(24, size * 0.4);

  return (
    <View style={[styles.container, style]} testID={testID}>
      <TouchableOpacity
        style={[
          styles.avatar,
          {
            width: avatarSize,
            height: avatarSize,
            borderRadius: avatarSize / 2,
          },
        ]}
        onPress={handleAvatarPress}
        disabled={!showCamera || loading}
        activeOpacity={showCamera ? 0.7 : 1}
      >
        {loading ? (
          <View style={[styles.avatarContent, { backgroundColor: COLORS.surfaceSecondary }]}>
            <Loader size={iconSize} color={COLORS.primary} />
          </View>
        ) : avatarUrl && !imageError ? (
          <Image
            source={{ uri: avatarUrl }}
            style={[
              styles.avatarImage,
              {
                width: avatarSize,
                height: avatarSize,
                borderRadius: avatarSize / 2,
              },
            ]}
            onError={handleImageError}
            testID={`${testID}-image`}
          />
        ) : (
          <View style={[styles.avatarContent, { backgroundColor: COLORS.primary }]}>
            <User size={iconSize} color={COLORS.white} />
          </View>
        )}
      </TouchableOpacity>

      {showCamera && !loading && (
        <TouchableOpacity
          style={[
            styles.cameraButton,
            {
              width: cameraSize,
              height: cameraSize,
              borderRadius: cameraSize / 2,
              bottom: 0,
              right: 0,
            },
          ]}
          onPress={handleAvatarPress}
          activeOpacity={0.7}
          testID={`${testID}-camera-button`}
        >
          <Camera size={cameraSize * 0.6} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
    borderWidth: 4,
    borderColor: COLORS.white,
    overflow: 'hidden',
  },
  avatarContent: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    resizeMode: 'cover',
  },
  cameraButton: {
    position: 'absolute',
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
    ...SHADOWS.md,
  },
});