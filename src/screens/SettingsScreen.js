import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {getNotificationPreferences, setNotificationPreferences} from '../services/NotificationService';

const SettingsScreen = ({navigation}) => {
  const [userData, setUserData] = useState(null);
  const [notificationSettings, setNotificationSettings] = useState({
    studyReminders: true,
    dailyMotivation: true,
    achievements: true,
    progressUpdates: true,
  });
  const [voiceSettings, setVoiceSettings] = useState({
    ttsEnabled: true,
    speechRecognition: true,
    voiceSpeed: 'normal',
  });
  const [appSettings, setAppSettings] = useState({
    darkMode: false,
    language: 'English',
    autoPlay: true,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      // Load user data
      const storedUserData = await AsyncStorage.getItem('userData');
      if (storedUserData) {
        setUserData(JSON.parse(storedUserData));
      }

      // Load notification settings
      const notifications = await getNotificationPreferences();
      setNotificationSettings(notifications);

      // Load other settings
      const voice = await AsyncStorage.getItem('voiceSettings');
      if (voice) setVoiceSettings(JSON.parse(voice));

      const app = await AsyncStorage.getItem('appSettings');
      if (app) setAppSettings(JSON.parse(app));

    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveNotificationSettings = async (newSettings) => {
    try {
      setNotificationSettings(newSettings);
      await setNotificationPreferences(newSettings);
    } catch (error) {
      console.error('Error saving notification settings:', error);
      Alert.alert('Error', 'Failed to save notification settings');
    }
  };

  const saveVoiceSettings = async (newSettings) => {
    try {
      setVoiceSettings(newSettings);
      await AsyncStorage.setItem('voiceSettings', JSON.stringify(newSettings));
    } catch (error) {
      console.error('Error saving voice settings:', error);
      Alert.alert('Error', 'Failed to save voice settings');
    }
  };

  const saveAppSettings = async (newSettings) => {
    try {
      setAppSettings(newSettings);
      await AsyncStorage.setItem('appSettings', JSON.stringify(newSettings));
    } catch (error) {
      console.error('Error saving app settings:', error);
      Alert.alert('Error', 'Failed to save app settings');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? Your progress will be saved.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('hasOnboarded');
              navigation.reset({
                index: 0,
                routes: [{name: 'Welcome'}],
              });
            } catch (error) {
              console.error('Logout error:', error);
            }
          }
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data. This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final Confirmation',
              'Are you absolutely sure? All your progress, settings, and data will be permanently lost.',
              [
                {text: 'Cancel', style: 'cancel'},
                {
                  text: 'Delete Forever',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      // Clear all stored data
                      await AsyncStorage.clear();
                      navigation.reset({
                        index: 0,
                        routes: [{name: 'Welcome'}],
                      });
                    } catch (error) {
                      console.error('Delete account error:', error);
                    }
                  }
                },
              ]
            );
          }
        },
      ]
    );
  };

  const handleRateApp = () => {
    // TODO: Implement app store rating
    Alert.alert('Rate App', 'This would open the app store for rating.');
  };

  const handleSupport = () => {
    // TODO: Implement support contact
    Alert.alert('Support', 'This would open support contact options.');
  };

  const handlePrivacyPolicy = () => {
    // TODO: Open privacy policy
    Alert.alert('Privacy Policy', 'This would open the privacy policy.');
  };

  const handleTermsOfService = () => {
    // TODO: Open terms of service
    Alert.alert('Terms of Service', 'This would open the terms of service.');
  };

  const renderSection = (title, children) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );

  const renderSettingRow = (icon, title, subtitle, rightComponent, onPress = null) => (
    <TouchableOpacity 
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}>
      <View style={styles.settingLeft}>
        <Icon name={icon} size={24} color="#6366F1" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingRight}>
        {rightComponent}
        {onPress && <Icon name="chevron-right" size={24} color="#9CA3AF" />}
      </View>
    </TouchableOpacity>
  );

  const renderProfile = () => (
    <View style={styles.profileSection}>
      <View style={styles.profileHeader}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileInitials}>
            {userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'}
          </Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{userData?.name || 'User'}</Text>
          <Text style={styles.profileEmail}>{userData?.email || 'No email set'}</Text>
          <Text style={styles.profileLevel}>{userData?.educationLevel || 'Education level not set'}</Text>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.editProfileButton}
        onPress={() => navigation.navigate('Onboarding')}
        activeOpacity={0.7}>
        <Icon name="edit" size={20} color="#6366F1" />
        <Text style={styles.editProfileText}>Edit Profile</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderProfile()}

        {renderSection('Notifications', [
          renderSettingRow(
            'notifications',
            'Study Reminders',
            'Get notified about scheduled sessions',
            <Switch
              value={notificationSettings.studyReminders}
              onValueChange={(value) => 
                saveNotificationSettings({...notificationSettings, studyReminders: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
            />
          ),
          renderSettingRow(
            'psychology',
            'Daily Motivation',
            'Receive daily motivational quotes',
            <Switch
              value={notificationSettings.dailyMotivation}
              onValueChange={(value) => 
                saveNotificationSettings({...notificationSettings, dailyMotivation: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
            />
          ),
          renderSettingRow(
            'emoji-events',
            'Achievements',
            'Get notified about new achievements',
            <Switch
              value={notificationSettings.achievements}
              onValueChange={(value) => 
                saveNotificationSettings({...notificationSettings, achievements: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
            />
          ),
          renderSettingRow(
            'trending-up',
            'Progress Updates',
            'Weekly progress reports',
            <Switch
              value={notificationSettings.progressUpdates}
              onValueChange={(value) => 
                saveNotificationSettings({...notificationSettings, progressUpdates: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
            />
          ),
        ])}

        {renderSection('Voice & Audio', [
          renderSettingRow(
            'volume-up',
            'Text-to-Speech',
            'Enable voice responses from AI tutors',
            <Switch
              value={voiceSettings.ttsEnabled}
              onValueChange={(value) => 
                saveVoiceSettings({...voiceSettings, ttsEnabled: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
            />
          ),
          renderSettingRow(
            'mic',
            'Speech Recognition',
            'Enable voice input for questions',
            <Switch
              value={voiceSettings.speechRecognition}
              onValueChange={(value) => 
                saveVoiceSettings({...voiceSettings, speechRecognition: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
            />
          ),
          renderSettingRow(
            'speed',
            'Voice Speed',
            `Currently: ${voiceSettings.voiceSpeed}`,
            null,
            () => {
              // TODO: Implement voice speed selector
              Alert.alert('Voice Speed', 'Voice speed selector coming soon!');
            }
          ),
        ])}

        {renderSection('App Preferences', [
          renderSettingRow(
            'dark-mode',
            'Dark Mode',
            'Use dark theme (coming soon)',
            <Switch
              value={appSettings.darkMode}
              onValueChange={(value) => 
                saveAppSettings({...appSettings, darkMode: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
              disabled={true}
            />
          ),
          renderSettingRow(
            'language',
            'Language',
            `Currently: ${appSettings.language}`,
            null,
            () => {
              // TODO: Implement language selector
              Alert.alert('Language', 'Language selection coming soon!');
            }
          ),
          renderSettingRow(
            'play-circle',
            'Auto-play Responses',
            'Automatically play AI voice responses',
            <Switch
              value={appSettings.autoPlay}
              onValueChange={(value) => 
                saveAppSettings({...appSettings, autoPlay: value})
              }
              trackColor={{false: '#D1D5DB', true: '#6366F1'}}
              thumbColor="#FFFFFF"
            />
          ),
        ])}

        {renderSection('Learning', [
          renderSettingRow(
            'library-books',
            'Subjects',
            'Manage your learning subjects',
            null,
            () => navigation.navigate('Tutors')
          ),
          renderSettingRow(
            'history',
            'Clear Learning History',
            'Reset your progress and chat history',
            null,
            () => {
              Alert.alert(
                'Clear Learning History',
                'This will delete all your chat history and progress data. Are you sure?',
                [
                  {text: 'Cancel', style: 'cancel'},
                  {
                    text: 'Clear',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        // TODO: Clear specific learning data
                        Alert.alert('Success', 'Learning history cleared successfully');
                      } catch (error) {
                        Alert.alert('Error', 'Failed to clear learning history');
                      }
                    }
                  },
                ]
              );
            }
          ),
        ])}

        {renderSection('Support & Feedback', [
          renderSettingRow(
            'help',
            'Help & FAQ',
            'Get help and find answers',
            null,
            () => navigation.navigate('Help')
          ),
          renderSettingRow(
            'feedback',
            'Send Feedback',
            'Help us improve the app',
            null,
            handleSupport
          ),
          renderSettingRow(
            'star',
            'Rate App',
            'Rate us on the app store',
            null,
            handleRateApp
          ),
        ])}

        {renderSection('Legal', [
          renderSettingRow(
            'privacy-tip',
            'Privacy Policy',
            'How we handle your data',
            null,
            handlePrivacyPolicy
          ),
          renderSettingRow(
            'gavel',
            'Terms of Service',
            'Terms and conditions',
            null,
            handleTermsOfService
          ),
        ])}

        {renderSection('Account', [
          renderSettingRow(
            'logout',
            'Logout',
            'Sign out of your account',
            null,
            handleLogout
          ),
          renderSettingRow(
            'delete-forever',
            'Delete Account',
            'Permanently delete your account',
            null,
            handleDeleteAccount
          ),
        ])}

        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appCopyright}>© 2024 AI Mobile Tutor</Text>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInitials: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  profileLevel: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
    marginLeft: 6,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  sectionContent: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  appVersion: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  appCopyright: {
    fontSize: 12,
    color: '#D1D5DB',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default SettingsScreen;
