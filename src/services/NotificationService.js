/**
 * Notification Service
 * 
 * Handles push notifications, local notifications, and study reminders
 */

import PushNotification from 'react-native-push-notification';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Initialize notification service
export const initializeNotifications = async () => {
  try {
    PushNotification.configure({
      // Called when token is generated (iOS and Android)
      onRegister: function (token) {
        console.log('TOKEN:', token);
        // TODO: Send token to your server
      },

      // Called when a remote notification is received
      onNotification: function (notification) {
        console.log('NOTIFICATION:', notification);
        
        // Handle notification tap
        if (notification.userInteraction) {
          handleNotificationTap(notification);
        }
      },

      // Called when a remote notification is received while the app is in the foreground
      onRemoteNotification: function (notification) {
        console.log('REMOTE NOTIFICATION:', notification);
      },

      // iOS only
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },

      // Should the initial notification be popped automatically
      popInitialNotification: true,

      // Should notification be handled when app is in foreground
      requestPermissions: true,
    });

    // Create notification channel (Android)
    PushNotification.createChannel(
      {
        channelId: 'ai-tutor-default',
        channelName: 'AI Tutor Notifications',
        channelDescription: 'General notifications for AI Tutor app',
        playSound: true,
        soundName: 'default',
        importance: 4,
        vibrate: true,
      },
      (created) => console.log(`createChannel returned '${created}'`)
    );

    // Create study reminders channel
    PushNotification.createChannel(
      {
        channelId: 'study-reminders',
        channelName: 'Study Reminders',
        channelDescription: 'Reminders for scheduled study sessions',
        playSound: true,
        soundName: 'default',
        importance: 4,
        vibrate: true,
      },
      (created) => console.log(`Study reminders channel created: ${created}`)
    );

    // Create motivational messages channel
    PushNotification.createChannel(
      {
        channelId: 'motivation',
        channelName: 'Motivational Messages',
        channelDescription: 'Daily motivational quotes and encouragement',
        playSound: false,
        importance: 2,
        vibrate: false,
      },
      (created) => console.log(`Motivation channel created: ${created}`)
    );

    console.log('Notification service initialized');
    return true;
  } catch (error) {
    console.error('Failed to initialize notifications:', error);
    return false;
  }
};

// Handle notification tap
const handleNotificationTap = (notification) => {
  const {data} = notification;
  
  switch (data?.type) {
    case 'study_reminder':
      // Navigate to chat or study session
      console.log('Opening study session');
      break;
    case 'quiz_reminder':
      // Navigate to assessment
      console.log('Opening assessment');
      break;
    case 'achievement':
      // Navigate to achievements
      console.log('Opening achievements');
      break;
    default:
      // Navigate to home
      console.log('Opening app home');
      break;
  }
};

// Schedule a local notification
export const scheduleLocalNotification = (options) => {
  const {
    title,
    message,
    date,
    channelId = 'ai-tutor-default',
    data = {},
  } = options;

  PushNotification.localNotificationSchedule({
    id: Date.now(),
    channelId,
    title,
    message,
    date,
    data,
    allowWhileIdle: true,
  });
};

// Show immediate local notification
export const showLocalNotification = (options) => {
  const {
    title,
    message,
    channelId = 'ai-tutor-default',
    data = {},
  } = options;

  PushNotification.localNotification({
    id: Date.now(),
    channelId,
    title,
    message,
    data,
  });
};

// Schedule study reminder
export const scheduleStudyReminder = (subject, datetime, message = null) => {
  const defaultMessage = `Time to study ${subject}! Your AI tutor is ready to help.`;
  
  scheduleLocalNotification({
    title: `Study Reminder: ${subject}`,
    message: message || defaultMessage,
    date: new Date(datetime),
    channelId: 'study-reminders',
    data: {
      type: 'study_reminder',
      subject,
    },
  });
};

// Schedule quiz reminder
export const scheduleQuizReminder = (subject, datetime) => {
  scheduleLocalNotification({
    title: `Quiz Available: ${subject}`,
    message: 'Test your knowledge and track your progress!',
    date: new Date(datetime),
    channelId: 'study-reminders',
    data: {
      type: 'quiz_reminder',
      subject,
    },
  });
};

// Send daily motivational notification
export const scheduleDailyMotivation = () => {
  const messages = [
    "Good morning! Ready to learn something new today? 🌟",
    "Your daily dose of learning awaits! Let's make progress together! 💪",
    "Knowledge is power. What will you discover today? 🧠",
    "Every expert was once a beginner. Keep going! 🚀",
    "Your future self will thank you for learning today! ✨",
  ];

  const randomMessage = messages[Math.floor(Math.random() * messages.length)];
  
  // Schedule for tomorrow at 9 AM
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  scheduleLocalNotification({
    title: 'Daily Motivation',
    message: randomMessage,
    date: tomorrow,
    channelId: 'motivation',
    data: {
      type: 'daily_motivation',
    },
  });
};

// Send achievement notification
export const sendAchievementNotification = (achievement) => {
  showLocalNotification({
    title: 'Achievement Unlocked! 🏆',
    message: `You've earned: ${achievement.name}`,
    channelId: 'ai-tutor-default',
    data: {
      type: 'achievement',
      achievement,
    },
  });
};

// Send progress milestone notification
export const sendProgressNotification = (milestone) => {
  showLocalNotification({
    title: 'Progress Milestone! 📈',
    message: milestone,
    channelId: 'ai-tutor-default',
    data: {
      type: 'progress_milestone',
    },
  });
};

// Schedule weekly study streak reminder
export const scheduleWeeklyStreakReminder = () => {
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(19, 0, 0, 0); // 7 PM

  scheduleLocalNotification({
    title: 'Keep Your Streak Going! 🔥',
    message: "Don't break your learning streak! Quick study session?",
    date: nextWeek,
    channelId: 'study-reminders',
    data: {
      type: 'streak_reminder',
    },
  });
};

// Cancel all notifications
export const cancelAllNotifications = () => {
  PushNotification.cancelAllLocalNotifications();
};

// Cancel specific notification
export const cancelNotification = (notificationId) => {
  PushNotification.cancelLocalNotifications({id: notificationId});
};

// Get all scheduled notifications
export const getScheduledNotifications = () => {
  return new Promise((resolve) => {
    PushNotification.getScheduledLocalNotifications((notifications) => {
      resolve(notifications);
    });
  });
};

// Set notification preferences
export const setNotificationPreferences = async (preferences) => {
  try {
    await AsyncStorage.setItem('notificationPreferences', JSON.stringify(preferences));
    
    // Cancel existing notifications if disabled
    if (!preferences.studyReminders) {
      // Cancel study reminder notifications
      // Implementation depends on how you track notification IDs
    }
    
    if (!preferences.dailyMotivation) {
      // Cancel motivation notifications
    }
    
    return true;
  } catch (error) {
    console.error('Failed to save notification preferences:', error);
    return false;
  }
};

// Get notification preferences
export const getNotificationPreferences = async () => {
  try {
    const preferences = await AsyncStorage.getItem('notificationPreferences');
    return preferences ? JSON.parse(preferences) : {
      studyReminders: true,
      dailyMotivation: true,
      achievements: true,
      progressUpdates: true,
    };
  } catch (error) {
    console.error('Failed to get notification preferences:', error);
    return {
      studyReminders: true,
      dailyMotivation: true,
      achievements: true,
      progressUpdates: true,
    };
  }
};

// Check notification permissions
export const checkNotificationPermissions = () => {
  return new Promise((resolve) => {
    PushNotification.checkPermissions((permissions) => {
      resolve(permissions);
    });
  });
};

// Request notification permissions
export const requestNotificationPermissions = () => {
  return new Promise((resolve) => {
    PushNotification.requestPermissions((permissions) => {
      resolve(permissions);
    });
  });
};

// Setup default notifications for new users
export const setupDefaultNotifications = async () => {
  try {
    const preferences = await getNotificationPreferences();
    
    if (preferences.dailyMotivation) {
      scheduleDailyMotivation();
    }
    
    if (preferences.studyReminders) {
      // Schedule a default study reminder for tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(15, 0, 0, 0); // 3 PM
      
      scheduleStudyReminder('General Studies', tomorrow);
    }
    
    return true;
  } catch (error) {
    console.error('Failed to setup default notifications:', error);
    return false;
  }
};

export default {
  initializeNotifications,
  scheduleLocalNotification,
  showLocalNotification,
  scheduleStudyReminder,
  scheduleQuizReminder,
  scheduleDailyMotivation,
  sendAchievementNotification,
  sendProgressNotification,
  scheduleWeeklyStreakReminder,
  cancelAllNotifications,
  cancelNotification,
  getScheduledNotifications,
  setNotificationPreferences,
  getNotificationPreferences,
  checkNotificationPermissions,
  requestNotificationPermissions,
  setupDefaultNotifications,
};
