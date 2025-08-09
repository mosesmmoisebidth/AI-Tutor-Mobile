import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import {LineChart, BarChart, PieChart} from 'react-native-chart-kit';
import * as Progress from 'react-native-progress';

import {analyzeProgress} from '../services/AIIntegrationService';

const {width} = Dimensions.get('window');
const chartConfig = {
  backgroundColor: '#FFFFFF',
  backgroundGradientFrom: '#FFFFFF',
  backgroundGradientTo: '#FFFFFF',
  color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '6',
    strokeWidth: '2',
    stroke: '#6366F1',
  },
};

const ProgressScreen = ({navigation}) => {
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('week');
  const [selectedSubject, setSelectedSubject] = useState('all');

  useEffect(() => {
    loadProgressData();
  }, [selectedTimeframe, selectedSubject]);

  const loadProgressData = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual progress data loading
      const mockProgressData = {
        overallScore: 78,
        learningStreak: 12,
        totalStudyTime: 2430, // in minutes
        completedSessions: 45,
        completedAssessments: 12,
        strengths: ['Problem-solving', 'Critical thinking', 'Pattern recognition'],
        weaknesses: ['Time management', 'Complex equations', 'Word problems'],
        recommendations: [
          'Practice more word problems in mathematics',
          'Focus on time management techniques',
          'Review algebra fundamentals',
          'Take short breaks between study sessions',
        ],
        subjectProgress: [
          {name: 'Math', progress: 0.85, score: 82, color: '#3B82F6'},
          {name: 'Science', progress: 0.72, score: 75, color: '#10B981'},
          {name: 'English', progress: 0.90, score: 88, color: '#8B5CF6'},
          {name: 'History', progress: 0.68, score: 71, color: '#F59E0B'},
        ],
        weeklyData: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            data: [20, 45, 28, 80, 99, 43, 65],
            color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
            strokeWidth: 2,
          }],
        },
        monthlyScores: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          datasets: [{
            data: [65, 72, 78, 85],
          }],
        },
        topicMastery: [
          {name: 'Algebra', value: 85, color: '#3B82F6'},
          {name: 'Geometry', value: 72, color: '#10B981'},
          {name: 'Statistics', value: 68, color: '#F59E0B'},
          {name: 'Calculus', value: 45, color: '#EF4444'},
        ],
        recentAchievements: [
          {id: 1, name: 'Math Wizard', icon: 'calculate', date: '2 days ago', description: 'Completed 10 math quizzes'},
          {id: 2, name: 'Study Streak', icon: 'local-fire-department', date: '1 week ago', description: '7 consecutive days of learning'},
          {id: 3, name: 'Quick Learner', icon: 'speed', date: '2 weeks ago', description: 'Improved score by 20%'},
        ],
      };
      
      setProgressData(mockProgressData);
    } catch (error) {
      console.error('Error loading progress data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProgressData();
  };

  const timeframes = [
    {key: 'week', label: 'This Week'},
    {key: 'month', label: 'This Month'},
    {key: 'year', label: 'This Year'},
  ];

  const subjects = [
    {key: 'all', label: 'All Subjects'},
    {key: 'math', label: 'Mathematics'},
    {key: 'science', label: 'Science'},
    {key: 'english', label: 'English'},
    {key: 'history', label: 'History'},
  ];

  const formatStudyTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const renderOverviewCards = () => (
    <View style={styles.overviewSection}>
      <Text style={styles.sectionTitle}>Overview</Text>
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <LinearGradient
            colors={['#6366F1', '#8B5CF6']}
            style={styles.statGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}>
            <Icon name="trending-up" size={32} color="#FFFFFF" />
            <Text style={styles.statValue}>{progressData.overallScore}%</Text>
            <Text style={styles.statLabel}>Overall Score</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient
            colors={['#10B981', '#059669']}
            style={styles.statGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}>
            <Icon name="local-fire-department" size={32} color="#FFFFFF" />
            <Text style={styles.statValue}>{progressData.learningStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient
            colors={['#F59E0B', '#D97706']}
            style={styles.statGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}>
            <Icon name="schedule" size={32} color="#FFFFFF" />
            <Text style={styles.statValue}>{formatStudyTime(progressData.totalStudyTime)}</Text>
            <Text style={styles.statLabel}>Study Time</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient
            colors={['#EC4899', '#BE185D']}
            style={styles.statGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}>
            <Icon name="assignment" size={32} color="#FFFFFF" />
            <Text style={styles.statValue}>{progressData.completedAssessments}</Text>
            <Text style={styles.statLabel}>Assessments</Text>
          </LinearGradient>
        </View>
      </View>
    </View>
  );

  const renderSubjectProgress = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Subject Progress</Text>
      
      <View style={styles.subjectProgressContainer}>
        {progressData.subjectProgress.map((subject, index) => (
          <TouchableOpacity
            key={index}
            style={styles.subjectProgressCard}
            onPress={() => navigation.navigate('SubjectTutor', {subject: subject.name.toLowerCase()})}
            activeOpacity={0.7}>
            <View style={styles.subjectHeader}>
              <View style={[styles.subjectIcon, {backgroundColor: subject.color}]}>
                <Icon 
                  name={subject.name === 'Math' ? 'calculate' : 
                        subject.name === 'Science' ? 'science' : 
                        subject.name === 'English' ? 'book' : 'history-edu'} 
                  size={24} 
                  color="#FFFFFF" 
                />
              </View>
              <View style={styles.subjectInfo}>
                <Text style={styles.subjectName}>{subject.name}</Text>
                <Text style={styles.subjectScore}>{subject.score}% average</Text>
              </View>
              <Text style={styles.subjectPercentage}>
                {Math.round(subject.progress * 100)}%
              </Text>
            </View>
            
            <Progress.Bar
              progress={subject.progress}
              width={width - 64}
              height={8}
              color={subject.color}
              unfilledColor="#E5E7EB"
              borderWidth={0}
              style={styles.subjectProgressBar}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderPerformanceChart = () => (
    <View style={styles.section}>
      <View style={styles.chartHeader}>
        <Text style={styles.sectionTitle}>Performance Trend</Text>
        <View style={styles.timeframePicker}>
          {timeframes.map((timeframe) => (
            <TouchableOpacity
              key={timeframe.key}
              style={[
                styles.timeframeOption,
                selectedTimeframe === timeframe.key && styles.selectedTimeframe,
              ]}
              onPress={() => setSelectedTimeframe(timeframe.key)}
              activeOpacity={0.7}>
              <Text style={[
                styles.timeframeText,
                selectedTimeframe === timeframe.key && styles.selectedTimeframeText,
              ]}>
                {timeframe.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.chartContainer}>
        {selectedTimeframe === 'week' ? (
          <LineChart
            data={progressData.weeklyData}
            width={width - 32}
            height={220}
            yAxisLabel=""
            yAxisSuffix="min"
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        ) : (
          <BarChart
            data={progressData.monthlyScores}
            width={width - 32}
            height={220}
            yAxisLabel=""
            yAxisSuffix="%"
            chartConfig={chartConfig}
            style={styles.chart}
          />
        )}
      </View>
    </View>
  );

  const renderTopicMastery = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Topic Mastery</Text>
      
      <View style={styles.topicMasteryContainer}>
        {progressData.topicMastery.map((topic, index) => (
          <View key={index} style={styles.topicItem}>
            <View style={styles.topicHeader}>
              <Text style={styles.topicName}>{topic.name}</Text>
              <Text style={styles.topicValue}>{topic.value}%</Text>
            </View>
            
            <Progress.Bar
              progress={topic.value / 100}
              width={width - 64}
              height={8}
              color={topic.color}
              unfilledColor="#E5E7EB"
              borderWidth={0}
              style={styles.topicProgressBar}
            />
          </View>
        ))}
      </View>
    </View>
  );

  const renderStrengthsWeaknesses = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Strengths & Areas for Improvement</Text>
      
      <View style={styles.strengthsWeaknessesContainer}>
        <View style={styles.strengthsCard}>
          <View style={styles.strengthsHeader}>
            <Icon name="trending-up" size={24} color="#10B981" />
            <Text style={styles.strengthsTitle}>Strengths</Text>
          </View>
          
          {progressData.strengths.map((strength, index) => (
            <View key={index} style={styles.strengthItem}>
              <Icon name="check-circle" size={20} color="#10B981" />
              <Text style={styles.strengthText}>{strength}</Text>
            </View>
          ))}
        </View>

        <View style={styles.weaknessesCard}>
          <View style={styles.weaknessesHeader}>
            <Icon name="trending-down" size={24} color="#F59E0B" />
            <Text style={styles.weaknessesTitle}>Focus Areas</Text>
          </View>
          
          {progressData.weaknesses.map((weakness, index) => (
            <View key={index} style={styles.weaknessItem}>
              <Icon name="radio-button-unchecked" size={20} color="#F59E0B" />
              <Text style={styles.weaknessText}>{weakness}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  const renderRecommendations = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>AI Recommendations</Text>
      
      <View style={styles.recommendationsContainer}>
        {progressData.recommendations.map((recommendation, index) => (
          <TouchableOpacity
            key={index}
            style={styles.recommendationCard}
            onPress={() => {
              // TODO: Navigate to specific recommendation action
              console.log('Recommendation tapped:', recommendation);
            }}
            activeOpacity={0.7}>
            <Icon name="lightbulb" size={24} color="#6366F1" />
            <Text style={styles.recommendationText}>{recommendation}</Text>
            <Icon name="arrow-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderRecentAchievements = () => (
    <View style={styles.section}>
      <View style={styles.achievementsHeader}>
        <Text style={styles.sectionTitle}>Recent Achievements</Text>
        <TouchableOpacity
          style={styles.viewAllButton}
          onPress={() => navigation.navigate('Motivation')}
          activeOpacity={0.7}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.achievementsContainer}>
        {progressData.recentAchievements.map((achievement) => (
          <View key={achievement.id} style={styles.achievementCard}>
            <View style={styles.achievementIcon}>
              <Icon name={achievement.icon} size={32} color="#6366F1" />
            </View>
            
            <View style={styles.achievementInfo}>
              <Text style={styles.achievementName}>{achievement.name}</Text>
              <Text style={styles.achievementDescription}>{achievement.description}</Text>
              <Text style={styles.achievementDate}>{achievement.date}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  if (loading && !progressData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Icon name="analytics" size={64} color="#6366F1" />
          <Text style={styles.loadingText}>Analyzing your progress...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6366F1']}
            tintColor="#6366F1"
          />
        }>
        {renderOverviewCards()}
        {renderSubjectProgress()}
        {renderPerformanceChart()}
        {renderTopicMastery()}
        {renderStrengthsWeaknesses()}
        {renderRecommendations()}
        {renderRecentAchievements()}
        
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#6B7280',
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  overviewSection: {
    paddingHorizontal: 16,
    paddingTop: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 44) / 2,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  subjectProgressContainer: {
    gap: 12,
  },
  subjectProgressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  subjectScore: {
    fontSize: 14,
    color: '#6B7280',
  },
  subjectPercentage: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6366F1',
  },
  subjectProgressBar: {
    alignSelf: 'center',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeframePicker: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 2,
  },
  timeframeOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  selectedTimeframe: {
    backgroundColor: '#6366F1',
  },
  timeframeText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  selectedTimeframeText: {
    color: '#FFFFFF',
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 16,
  },
  topicMasteryContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  topicItem: {
    marginBottom: 16,
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  topicName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  topicValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
  },
  topicProgressBar: {
    alignSelf: 'center',
  },
  strengthsWeaknessesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  strengthsCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  weaknessesCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  strengthsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weaknessesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  strengthsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 8,
  },
  weaknessesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F59E0B',
    marginLeft: 8,
  },
  strengthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  weaknessItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  strengthText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  weaknessText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  recommendationsContainer: {
    gap: 12,
  },
  recommendationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    marginLeft: 12,
    marginRight: 8,
    lineHeight: 20,
  },
  achievementsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  viewAllText: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '500',
  },
  achievementsContainer: {
    gap: 12,
  },
  achievementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  achievementIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  achievementDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default ProgressScreen;
