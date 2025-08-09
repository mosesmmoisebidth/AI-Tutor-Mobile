import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Placeholder for AI Integration
import {getMotivationalQuote} from '../services/AIIntegrationService';

const {width} = Dimensions.get('window');

const HomeScreen = ({navigation}) => {
  const [userData, setUserData] = useState(null);
  const [motivationalQuote, setMotivationalQuote] = useState('');
  const [learningStreak, setLearningStreak] = useState(0);
  const [upcomingSessions, setUpcomingSessions] = useState([]);

  useEffect(() => {
    loadUserData();
    loadMotivationalQuote();
    loadUpcomingSessions();
  }, []);

  const loadUserData = async () => {
    try {
      const storedUserData = await AsyncStorage.getItem('userData');
      if (storedUserData) {
        setUserData(JSON.parse(storedUserData));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadMotivationalQuote = async () => {
    try {
      // TODO: Replace with actual AI service call
      const quote = await getMotivationalQuote();
      setMotivationalQuote(quote || "Keep learning, keep growing! Every small step counts towards your goals. 🌟");
    } catch (error) {
      setMotivationalQuote("Keep learning, keep growing! Every small step counts towards your goals. 🌟");
    }
  };

  const loadUpcomingSessions = async () => {
    // TODO: Replace with actual data from scheduling service
    try {
      const sessions = [
        {id: 1, subject: 'Mathematics', time: '2:00 PM', agent: 'Math Tutor'},
        {id: 2, subject: 'Science', time: '4:00 PM', agent: 'Science Tutor'},
      ];
      setUpcomingSessions(sessions);
      
      // Load learning streak
      const streak = await AsyncStorage.getItem('learningStreak');
      setLearningStreak(parseInt(streak) || 0);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const tutorAgents = [
    {
      id: 'math',
      name: 'Math Tutor',
      subject: 'Mathematics',
      icon: 'calculate',
      color: '#3B82F6',
      description: 'Algebra, Geometry, Calculus',
    },
    {
      id: 'science',
      name: 'Science Tutor',
      subject: 'Science',
      icon: 'science',
      color: '#10B981',
      description: 'Physics, Chemistry, Biology',
    },
    {
      id: 'language',
      name: 'Language Tutor',
      subject: 'English',
      icon: 'book',
      color: '#8B5CF6',
      description: 'Grammar, Writing, Literature',
    },
    {
      id: 'history',
      name: 'History Tutor',
      subject: 'History',
      icon: 'history-edu',
      color: '#F59E0B',
      description: 'World History, Geography',
    },
  ];

  const quickActions = [
    {
      id: 'start-chat',
      title: 'Start Learning',
      subtitle: 'Chat with AI Tutors',
      icon: 'chat',
      color: '#6366F1',
      action: () => navigation.navigate('Chat'),
    },
    {
      id: 'take-quiz',
      title: 'Take Assessment',
      subtitle: 'Test your knowledge',
      icon: 'quiz',
      color: '#EC4899',
      action: () => navigation.navigate('Assessment'),
    },
    {
      id: 'view-progress',
      title: 'View Progress',
      subtitle: 'Track your learning',
      icon: 'trending-up',
      color: '#10B981',
      action: () => navigation.navigate('Progress'),
    },
    {
      id: 'schedule',
      title: 'Study Schedule',
      subtitle: 'Plan your sessions',
      icon: 'event',
      color: '#F59E0B',
      action: () => navigation.navigate('Schedule'),
    },
  ];

  const handleTutorPress = (tutor) => {
    navigation.navigate('Chat', {
      agentType: tutor.id,
      agentName: tutor.name,
      subject: tutor.subject,
    });
  };

  const renderWelcomeSection = () => (
    <LinearGradient
      colors={['#6366F1', '#8B5CF6']}
      style={styles.welcomeSection}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}>
      <View style={styles.welcomeContent}>
        <Text style={styles.welcomeText}>
          Welcome back, {userData?.name || 'Learner'}! 👋
        </Text>
        <Text style={styles.streakText}>
          🔥 {learningStreak} day learning streak!
        </Text>
      </View>
    </LinearGradient>
  );

  const renderMotivationWidget = () => (
    <View style={styles.motivationWidget}>
      <View style={styles.motivationHeader}>
        <Icon name="lightbulb" size={24} color="#F59E0B" />
        <Text style={styles.motivationTitle}>Daily Motivation</Text>
      </View>
      <Text style={styles.motivationText}>{motivationalQuote}</Text>
    </View>
  );

  const renderTutorAgents = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your AI Tutors</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Tutors')}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tutorsContainer}>
        {tutorAgents.map((tutor) => (
          <TouchableOpacity
            key={tutor.id}
            style={styles.tutorCard}
            onPress={() => handleTutorPress(tutor)}
            activeOpacity={0.7}>
            <View style={[styles.tutorIcon, {backgroundColor: tutor.color}]}>
              <Icon name={tutor.icon} size={28} color="#FFFFFF" />
            </View>
            <Text style={styles.tutorName}>{tutor.name}</Text>
            <Text style={styles.tutorDescription}>{tutor.description}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        {quickActions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.quickActionCard}
            onPress={action.action}
            activeOpacity={0.7}>
            <View style={[styles.quickActionIcon, {backgroundColor: action.color}]}>
              <Icon name={action.icon} size={24} color="#FFFFFF" />
            </View>
            <Text style={styles.quickActionTitle}>{action.title}</Text>
            <Text style={styles.quickActionSubtitle}>{action.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderUpcomingSessions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Today's Schedule</Text>
      {upcomingSessions.length > 0 ? (
        upcomingSessions.map((session) => (
          <TouchableOpacity
            key={session.id}
            style={styles.sessionCard}
            onPress={() => navigation.navigate('Schedule')}
            activeOpacity={0.7}>
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionSubject}>{session.subject}</Text>
              <Text style={styles.sessionAgent}>{session.agent}</Text>
            </View>
            <Text style={styles.sessionTime}>{session.time}</Text>
          </TouchableOpacity>
        ))
      ) : (
        <TouchableOpacity
          style={styles.emptySessionCard}
          onPress={() => navigation.navigate('Schedule')}
          activeOpacity={0.7}>
          <Icon name="add-circle-outline" size={32} color="#6366F1" />
          <Text style={styles.emptySessionText}>Schedule your first session</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderNotificationsPanel = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Notifications</Text>
      <View style={styles.notificationCard}>
        <Icon name="assignment" size={24} color="#EC4899" />
        <View style={styles.notificationContent}>
          <Text style={styles.notificationTitle}>New Quiz Available!</Text>
          <Text style={styles.notificationText}>
            Test your knowledge in Mathematics
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderWelcomeSection()}
        {renderMotivationWidget()}
        {renderTutorAgents()}
        {renderQuickActions()}
        {renderUpcomingSessions()}
        {renderNotificationsPanel()}
        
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
  welcomeSection: {
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  welcomeContent: {
    padding: 24,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  streakText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  motivationWidget: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  motivationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  motivationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  motivationText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '500',
  },
  tutorsContainer: {
    paddingRight: 16,
  },
  tutorCard: {
    backgroundColor: '#FFFFFF',
    width: 140,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tutorIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  tutorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  tutorDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    backgroundColor: '#FFFFFF',
    width: (width - 44) / 2,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionSubject: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  sessionAgent: {
    fontSize: 14,
    color: '#6B7280',
  },
  sessionTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
  },
  emptySessionCard: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  emptySessionText: {
    fontSize: 16,
    color: '#6366F1',
    marginLeft: 12,
    fontWeight: '500',
  },
  notificationCard: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  notificationContent: {
    flex: 1,
    marginLeft: 12,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  notificationText: {
    fontSize: 14,
    color: '#6B7280',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default HomeScreen;
