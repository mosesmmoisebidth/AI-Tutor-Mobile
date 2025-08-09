import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {StatusBar, StyleSheet} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import Screens
import WelcomeScreen from './screens/WelcomeScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import MainTabNavigator from './navigation/MainTabNavigator';
import ChatScreen from './screens/ChatScreen';
import SubjectTutorScreen from './screens/SubjectTutorScreen';
import AssessmentScreen from './screens/AssessmentScreen';
import MotivationScreen from './screens/MotivationScreen';
import HelpScreen from './screens/HelpScreen';

// Import Services (Placeholder for integration)
import {initializeAIServices} from './services/AIIntegrationService';
import {initializeNotifications} from './services/NotificationService';

const Stack = createStackNavigator();

const App = () => {
  const [isFirstTime, setIsFirstTime] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Check if first time user
      const hasOnboarded = await AsyncStorage.getItem('hasOnboarded');
      setIsFirstTime(hasOnboarded === null);

      // Initialize services (placeholders for future integration)
      await initializeAIServices();
      await initializeNotifications();

      setIsLoading(false);
    } catch (error) {
      console.error('App initialization error:', error);
      setIsLoading(false);
    }
  };

  if (isLoading || isFirstTime === null) {
    // You can add a proper loading screen here
    return null;
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <Stack.Navigator
        initialRouteName={isFirstTime ? 'Welcome' : 'Main'}
        screenOptions={{
          headerShown: false,
          cardStyle: {backgroundColor: '#FFFFFF'},
        }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabNavigator} />
        <Stack.Screen 
          name="Chat" 
          component={ChatScreen}
          options={{
            headerShown: true,
            title: 'AI Tutor',
            headerStyle: styles.headerStyle,
            headerTitleStyle: styles.headerTitle,
          }}
        />
        <Stack.Screen 
          name="SubjectTutor" 
          component={SubjectTutorScreen}
          options={{
            headerShown: true,
            headerStyle: styles.headerStyle,
            headerTitleStyle: styles.headerTitle,
          }}
        />
        <Stack.Screen 
          name="Assessment" 
          component={AssessmentScreen}
          options={{
            headerShown: true,
            title: 'Assessment',
            headerStyle: styles.headerStyle,
            headerTitleStyle: styles.headerTitle,
          }}
        />
        <Stack.Screen 
          name="Motivation" 
          component={MotivationScreen}
          options={{
            headerShown: true,
            title: 'Achievements',
            headerStyle: styles.headerStyle,
            headerTitleStyle: styles.headerTitle,
          }}
        />
        <Stack.Screen 
          name="Help" 
          component={HelpScreen}
          options={{
            headerShown: true,
            title: 'Help & Support',
            headerStyle: styles.headerStyle,
            headerTitleStyle: styles.headerTitle,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  headerStyle: {
    backgroundColor: '#6366F1',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default App;
