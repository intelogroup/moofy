import { supabase } from '@/lib/supabase';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

export interface AvatarUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export interface AvatarOptions {
  quality?: number;
  size?: number;
  format?: 'jpeg' | 'png';
}

class AvatarService {
  private readonly BUCKET_NAME = 'avatars';
  private readonly DEFAULT_SIZE = 200;
  private readonly DEFAULT_QUALITY = 0.8;

  async initializeBucket(): Promise<boolean> {
    try {
      // Check if bucket exists
      const { data: buckets, error: listError } = await supabase.storage.listBuckets();
      
      if (listError) {
        console.error('Error listing buckets:', listError);
        return false;
      }

      const bucketExists = buckets?.some(bucket => bucket.name === this.BUCKET_NAME);
      
      if (!bucketExists) {
        // Create the bucket if it doesn't exist
        const { error: createError } = await supabase.storage.createBucket(this.BUCKET_NAME, {
          public: true,
          allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
          fileSizeLimit: 5 * 1024 * 1024, // 5MB limit
        });

        if (createError) {
          console.error('Error creating bucket:', createError);
          return false;
        }

        console.log('Avatar bucket created successfully');
      }

      return true;
    } catch (error) {
      console.error('Error initializing bucket:', error);
      return false;
    }
  }

  async requestPermissions(): Promise<boolean> {
    try {
      if (Platform.OS !== 'web') {
        const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
        const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        return cameraStatus === 'granted' && libraryStatus === 'granted';
      }
      return true;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  async pickImageFromCamera(options: AvatarOptions = {}): Promise<ImagePicker.ImagePickerResult | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Camera permission not granted');
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1], // Square aspect ratio
        quality: options.quality || this.DEFAULT_QUALITY,
        base64: false,
      });

      return result;
    } catch (error) {
      console.error('Error picking image from camera:', error);
      return null;
    }
  }

  async pickImageFromLibrary(options: AvatarOptions = {}): Promise<ImagePicker.ImagePickerResult | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Media library permission not granted');
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1], // Square aspect ratio
        quality: options.quality || this.DEFAULT_QUALITY,
        base64: false,
      });

      return result;
    } catch (error) {
      console.error('Error picking image from library:', error);
      return null;
    }
  }

  async processImage(uri: string, options: AvatarOptions = {}): Promise<string | null> {
    try {
      if (!uri?.trim() || uri.length > 2000) return null;
      const sanitizedUri = uri.trim();
      
      const size = options.size || this.DEFAULT_SIZE;
      const quality = options.quality || this.DEFAULT_QUALITY;
      const format = options.format || 'jpeg';

      // Crop and resize the image
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        sanitizedUri,
        [
          { resize: { width: size, height: size } }
        ],
        {
          compress: quality,
          format: format === 'jpeg' ? ImageManipulator.SaveFormat.JPEG : ImageManipulator.SaveFormat.PNG,
          base64: false,
        }
      );

      return manipulatedImage.uri;
    } catch (error) {
      console.error('Error processing image:', error);
      return null;
    }
  }

  async uploadAvatar(imageUri: string, userId: string, options: AvatarOptions = {}): Promise<AvatarUploadResult> {
    try {
      if (!imageUri?.trim() || imageUri.length > 2000) {
        return { success: false, error: 'Invalid image URI' };
      }
      if (!userId?.trim() || userId.length > 100) {
        return { success: false, error: 'Invalid user ID' };
      }
      
      const sanitizedImageUri = imageUri.trim();
      const sanitizedUserId = userId.trim();
      
      // Initialize bucket if needed
      const bucketReady = await this.initializeBucket();
      if (!bucketReady) {
        return { success: false, error: 'Failed to initialize storage bucket' };
      }

      // Process the image (crop and resize)
      const processedUri = await this.processImage(sanitizedImageUri, options);
      if (!processedUri) {
        return { success: false, error: 'Failed to process image' };
      }

      // Create file name with timestamp to avoid conflicts
      const timestamp = Date.now();
      const fileExtension = options.format === 'png' ? 'png' : 'jpg';
      const fileName = `${sanitizedUserId}_${timestamp}.${fileExtension}`;

      // Convert image to blob for upload
      let fileBlob: Blob;
      
      if (Platform.OS === 'web') {
        const response = await fetch(processedUri);
        fileBlob = await response.blob();
      } else {
        // For mobile, we need to read the file
        const response = await fetch(processedUri);
        const arrayBuffer = await response.arrayBuffer();
        fileBlob = new Blob([arrayBuffer], { 
          type: options.format === 'png' ? 'image/png' : 'image/jpeg' 
        });
      }

      // Delete old avatar if exists
      await this.deleteOldAvatars(sanitizedUserId);

      // Upload to Supabase Storage
      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(fileName, fileBlob, {
          cacheControl: '3600',
          upsert: false,
          contentType: options.format === 'png' ? 'image/png' : 'image/jpeg',
        });

      if (error) {
        console.error('Upload error:', error);
        return { success: false, error: error.message };
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(this.BUCKET_NAME)
        .getPublicUrl(fileName);

      if (!urlData?.publicUrl) {
        return { success: false, error: 'Failed to get public URL' };
      }

      // Update user profile with avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({
          id: sanitizedUserId,
          avatar_url: urlData.publicUrl,
          updated_at: new Date().toISOString(),
        });

      if (updateError) {
        console.error('Profile update error:', updateError);
        // Don't fail the upload if profile update fails
      }

      return { success: true, url: urlData.publicUrl };
    } catch (error) {
      console.error('Avatar upload error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  async deleteOldAvatars(userId: string): Promise<void> {
    try {
      if (!userId?.trim() || userId.length > 100) return;
      const sanitizedUserId = userId.trim();
      
      // List all files for this user
      const { data: files, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .list('', {
          search: sanitizedUserId,
        });

      if (error || !files) {
        console.log('No old avatars to delete or error listing files:', error);
        return;
      }

      // Delete old files
      const filesToDelete = files.map(file => file.name);
      if (filesToDelete.length > 0) {
        const { error: deleteError } = await supabase.storage
          .from(this.BUCKET_NAME)
          .remove(filesToDelete);

        if (deleteError) {
          console.error('Error deleting old avatars:', deleteError);
        }
      }
    } catch (error) {
      console.error('Error in deleteOldAvatars:', error);
    }
  }

  async getUserAvatar(userId: string): Promise<string | null> {
    try {
      if (!userId?.trim() || userId.length > 100) return null;
      const sanitizedUserId = userId.trim();
      
      const { data, error } = await supabase
        .from('profiles')
        .select('avatar_url')
        .eq('id', sanitizedUserId)
        .single();

      if (error || !data) {
        return null;
      }

      return data.avatar_url;
    } catch (error) {
      console.error('Error getting user avatar:', error);
      return null;
    }
  }

  async deleteAvatar(userId: string): Promise<boolean> {
    try {
      if (!userId?.trim() || userId.length > 100) return false;
      const sanitizedUserId = userId.trim();
      
      // Delete files from storage
      await this.deleteOldAvatars(sanitizedUserId);

      // Update profile to remove avatar URL
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: null, updated_at: new Date().toISOString() })
        .eq('id', sanitizedUserId);

      if (error) {
        console.error('Error updating profile:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error deleting avatar:', error);
      return false;
    }
  }
}

export const avatarService = new AvatarService();