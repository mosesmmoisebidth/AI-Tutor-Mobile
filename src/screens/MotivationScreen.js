import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

const MotivationScreen = ({navigation}) => {
  const achievements = [
    {id: 1, name: 'First Steps', description: 'Completed your first lesson', icon: 'star', earned: true},
    {id: 2, name: 'Quick Learner', description: 'Scored 90% on a quiz', icon: 'speed', earned: true},
    {id: 3, name: 'Study Streak', description: '7 consecutive days of learning', icon: 'local-fire-department', earned: true},
    {id: 4, name: 'Math Wizard', description: 'Mastered algebra basics', icon: 'calculate', earned: false},
    {id: 5, name: 'Science Explorer', description: 'Completed 10 science lessons', icon: 'science', earned: false},
  ];

  const handleStartMotivationChat = () => {
    navigation.navigate('Chat', {
      agentType: 'motivation',
      agentName: 'Motivation Coach',
      subject: 'motivation',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Motivational Header */}
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#EC4899']}
          style={styles.motivationHeader}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}>
          <Icon name="emoji-events" size={64} color="#FFFFFF" />
          <Text style={styles.headerTitle}>Keep Going!</Text>
          <Text style={styles.headerSubtitle}>
            You're making amazing progress. Every step forward is an achievement!
          </Text>
          
          <TouchableOpacity
            style={styles.motivationButton}
            onPress={handleStartMotivationChat}
            activeOpacity={0.7}>
            <Text style={styles.motivationButtonText}>Talk to Motivation Coach</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Achievements Section */}
        <View style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>Your Achievements</Text>
          
          <View style={styles.achievementsGrid}>
            {achievements.map((achievement) => (
              <View 
                key={achievement.id} 
                style={[
                  styles.achievementCard,
                  achievement.earned ? styles.earnedCard : styles.lockedCard
                ]}>
                <View style={[
                  styles.achievementIcon,
                  achievement.earned ? styles.earnedIcon : styles.lockedIcon
                ]}>
                  <Icon 
                    name={achievement.icon} 
                    size={32} 
                    color={achievement.earned ? "#FFFFFF" : "#9CA3AF"} 
                  />
                </View>
                <Text style={[
                  styles.achievementName,
                  !achievement.earned && styles.lockedText
                ]}>
                  {achievement.name}
                </Text>
                <Text style={[
                  styles.achievementDescription,
                  !achievement.earned && styles.lockedText
                ]}>
                  {achievement.description}
                </Text>
                {achievement.earned && (
                  <View style={styles.earnedBadge}>
                    <Icon name="check-circle" size={20} color="#10B981" />
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Motivational Quotes */}
        <View style={styles.quotesSection}>
          <Text style={styles.sectionTitle}>Daily Inspiration</Text>
          
          <View style={styles.quoteCard}>
            <Icon name="format-quote" size={32} color="#6366F1" />
            <Text style={styles.quoteText}>
              "The expert in anything was once a beginner. Keep learning, keep growing!"
            </Text>
          </View>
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
  motivationHeader: {
    alignItems: 'center',
    padding: 32,
    margin: 16,
    borderRadius: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  motivationButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  motivationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  achievementsSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 20,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  achievementCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  earnedCard: {
    borderWidth: 2,
    borderColor: '#10B981',
  },
  lockedCard: {
    opacity: 0.6,
  },
  achievementIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  earnedIcon: {
    backgroundColor: '#10B981',
  },
  lockedIcon: {
    backgroundColor: '#F3F4F6',
  },
  achievementName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  lockedText: {
    color: '#9CA3AF',
  },
  earnedBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 2,
  },
  quotesSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  quoteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quoteText: {
    fontSize: 18,
    color: '#374151',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 28,
    marginTop: 16,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default MotivationScreen;
