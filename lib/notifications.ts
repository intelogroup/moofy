import * as Notifications from 'expo-notifications';
import type { DailyTriggerInput, WeeklyTriggerInput, TimeIntervalTriggerInput } from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationSettings {
  dailyReminder: boolean;
  reminderTime: string; // HH:MM format
  weeklyReport: boolean;
  streakCelebration: boolean;
  healthInsights: boolean;
}

export class NotificationService {
  static async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') {
      console.log('Push notifications not supported on web');
      return false;
    }

    if (!Device.isDevice) {
      console.log('Must use physical device for Push Notifications');
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return false;
    }

    return true;
  }

  static async getPushToken(): Promise<string | null> {
    if (Platform.OS === 'web') {
      return null;
    }

    try {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
      
      if (!projectId) {
        console.log('No project ID found for push notifications');
        return null;
      }

      const token = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      console.log('Push token:', token.data);
      return token.data;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  }

  static async scheduleDailyReminder(time: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return null;
    }

    try {
      // Cancel existing daily reminder
      await this.cancelNotification('daily-reminder');

      const [hours, minutes] = time.split(':').map(Number);
      
      const identifier = await Notifications.scheduleNotificationAsync({
        identifier: 'daily-reminder',
        content: {
          title: '🚽 Daily Check-in',
          body: 'How are you feeling today? Log your bowel movement to track your health.',
          data: { type: 'daily-reminder' },
        },
        trigger: {
          type: 'daily',
          hour: hours,
          minute: minutes,
          repeats: true,
        } as DailyTriggerInput,
      });

      console.log('Daily reminder scheduled:', identifier);
      return identifier;
    } catch (error) {
      console.error('Error scheduling daily reminder:', error);
      return null;
    }
  }

  static async scheduleWeeklyReport(): Promise<string | null> {
    if (Platform.OS === 'web') {
      return null;
    }

    try {
      // Cancel existing weekly report
      await this.cancelNotification('weekly-report');

      const identifier = await Notifications.scheduleNotificationAsync({
        identifier: 'weekly-report',
        content: {
          title: '📊 Weekly Health Report',
          body: 'Your weekly bowel health summary is ready! Check your progress and insights.',
          data: { type: 'weekly-report' },
        },
        trigger: {
          type: 'weekly',
          weekday: 1, // Monday
          hour: 9,
          minute: 0,
          repeats: true,
        } as WeeklyTriggerInput,
      });

      console.log('Weekly report scheduled:', identifier);
      return identifier;
    } catch (error) {
      console.error('Error scheduling weekly report:', error);
      return null;
    }
  }

  static async scheduleStreakCelebration(streakDays: number): Promise<string | null> {
    if (Platform.OS === 'web') {
      return null;
    }

    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 Streak Achievement!',
          body: `Congratulations! You've maintained daily movements for ${streakDays} days in a row!`,
          data: { type: 'streak-celebration', streakDays },
        },
        trigger: null, // Immediate notification
      });

      console.log('Streak celebration scheduled:', identifier);
      return identifier;
    } catch (error) {
      console.error('Error scheduling streak celebration:', error);
      return null;
    }
  }

  static async scheduleHealthInsight(title: string, message: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return null;
    }

    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: `💡 ${title}`,
          body: message,
          data: { type: 'health-insight' },
        },
        trigger: {
          type: 'timeInterval',
          seconds: 5, // Show after 5 seconds
        } as TimeIntervalTriggerInput,
      });

      console.log('Health insight scheduled:', identifier);
      return identifier;
    } catch (error) {
      console.error('Error scheduling health insight:', error);
      return null;
    }
  }

  static async cancelNotification(identifier: string): Promise<void> {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      console.log('Notification cancelled:', identifier);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  static async cancelAllNotifications(): Promise<void> {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
    }
  }

  static async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    if (Platform.OS === 'web') {
      return [];
    }

    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      console.log('Scheduled notifications:', notifications.length);
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  // Handle notification responses
  static addNotificationResponseListener(
    listener: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(listener);
  }

  static addNotificationReceivedListener(
    listener: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(listener);
  }
}