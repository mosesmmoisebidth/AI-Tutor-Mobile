import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const HelpScreen = ({navigation}) => {
  const [expandedFAQ, setExpandedFAQ] = useState(null);

  const faqs = [
    {
      id: 1,
      question: 'How do I start a conversation with an AI tutor?',
      answer: 'You can start chatting with an AI tutor by tapping the "Start Learning" button on the home screen, or by going to the Tutors tab and selecting a specific subject tutor. The AI will introduce itself and ask how it can help you.',
    },
    {
      id: 2,
      question: 'Can I switch between different tutors during a conversation?',
      answer: 'Yes! While chatting, tap on the tutor name at the top of the screen to see a list of available tutors. You can switch to a different subject expert at any time, and the context of your conversation will be maintained.',
    },
    {
      id: 3,
      question: 'How do I use voice input and output features?',
      answer: 'Tap the microphone button in the chat interface to use voice input. The AI tutor can also speak its responses - just tap the speaker icon next to any message to hear it read aloud. You can adjust these settings in Settings > Voice & Audio.',
    },
    {
      id: 4,
      question: 'How do assessments and quizzes work?',
      answer: 'Assessments are generated based on your learning progress and chosen subjects. You can take quizzes from the home screen or schedule them in advance. After completing an assessment, you\'ll receive detailed feedback and explanations for each question.',
    },
    {
      id: 5,
      question: 'How can I track my learning progress?',
      answer: 'Visit the Progress tab to see detailed analytics about your learning journey, including subject-wise progress, strengths, areas for improvement, and AI-generated recommendations for your next steps.',
    },
    {
      id: 6,
      question: 'How do I schedule study sessions?',
      answer: 'Go to the Schedule tab where you can view your calendar and add study sessions. Select a date, choose your preferred time and subject, and the app will send you a reminder when it\'s time to study.',
    },
    {
      id: 7,
      question: 'Can I upload images or documents for help?',
      answer: 'Yes! In any chat conversation, tap the attachment icon to upload photos of homework problems, documents, or handwritten notes. The AI tutor can analyze and help you with the content.',
    },
    {
      id: 8,
      question: 'How do I manage notifications?',
      answer: 'Go to Settings > Notifications to customize when and what type of notifications you receive. You can enable or disable study reminders, daily motivation messages, achievement notifications, and progress updates.',
    },
    {
      id: 9,
      question: 'Is my data safe and private?',
      answer: 'Yes, we take your privacy seriously. All conversations and progress data are stored securely and are never shared with third parties. You can review our Privacy Policy in the Settings menu for more details.',
    },
    {
      id: 10,
      question: 'How do I reset my progress or start over?',
      answer: 'You can clear your learning history in Settings > Learning > Clear Learning History. To completely start over, you can delete your account in Settings > Account, but this action cannot be undone.',
    },
  ];

  const tutorials = [
    {
      id: 1,
      title: 'Getting Started',
      description: 'Learn the basics of using your AI tutor',
      icon: 'play-circle-filled',
      color: '#6366F1',
    },
    {
      id: 2,
      title: 'Chat Features',
      description: 'Discover voice, text, and media sharing options',
      icon: 'chat',
      color: '#10B981',
    },
    {
      id: 3,
      title: 'Taking Assessments',
      description: 'How to take quizzes and understand your results',
      icon: 'quiz',
      color: '#EC4899',
    },
    {
      id: 4,
      title: 'Progress Tracking',
      description: 'Understanding your learning analytics',
      icon: 'analytics',
      color: '#F59E0B',
    },
    {
      id: 5,
      title: 'Study Scheduling',
      description: 'Plan and organize your study sessions',
      icon: 'event',
      color: '#8B5CF6',
    },
  ];

  const quickActions = [
    {
      id: 1,
      title: 'Contact Support',
      description: 'Get help from our support team',
      icon: 'support-agent',
      action: () => {
        Alert.alert(
          'Contact Support',
          'You can reach our support team at:\n\nEmail: support@aimobiletutor.com\nResponse time: 24-48 hours',
          [
            {text: 'OK'},
            {text: 'Send Email', onPress: () => Linking.openURL('mailto:support@aimobiletutor.com')},
          ]
        );
      },
    },
    {
      id: 2,
      title: 'Report a Bug',
      description: 'Found an issue? Let us know',
      icon: 'bug-report',
      action: () => {
        Alert.alert(
          'Report a Bug',
          'Please describe the issue you encountered and we\'ll fix it as soon as possible.',
          [
            {text: 'Cancel'},
            {text: 'Send Report', onPress: () => Linking.openURL('mailto:bugs@aimobiletutor.com')},
          ]
        );
      },
    },
    {
      id: 3,
      title: 'Feature Request',
      description: 'Suggest new features or improvements',
      icon: 'lightbulb',
      action: () => {
        Alert.alert(
          'Feature Request',
          'Have an idea for a new feature? We\'d love to hear it!',
          [
            {text: 'Cancel'},
            {text: 'Send Request', onPress: () => Linking.openURL('mailto:features@aimobiletutor.com')},
          ]
        );
      },
    },
    {
      id: 4,
      title: 'Privacy Policy',
      description: 'Learn how we protect your data',
      icon: 'privacy-tip',
      action: () => {
        Alert.alert('Privacy Policy', 'This would open the full privacy policy.');
      },
    },
  ];

  const toggleFAQ = (id) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const renderFAQSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
      <View style={styles.faqContainer}>
        {faqs.map((faq) => (
          <View key={faq.id} style={styles.faqItem}>
            <TouchableOpacity
              style={styles.faqQuestion}
              onPress={() => toggleFAQ(faq.id)}
              activeOpacity={0.7}>
              <Text style={styles.faqQuestionText}>{faq.question}</Text>
              <Icon 
                name={expandedFAQ === faq.id ? 'keyboard-arrow-up' : 'keyboard-arrow-down'} 
                size={24} 
                color="#6366F1" 
              />
            </TouchableOpacity>
            {expandedFAQ === faq.id && (
              <View style={styles.faqAnswer}>
                <Text style={styles.faqAnswerText}>{faq.answer}</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  const renderTutorialsSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Video Tutorials</Text>
      <Text style={styles.sectionSubtitle}>
        Watch these quick tutorials to get the most out of your AI tutor
      </Text>
      
      <View style={styles.tutorialsGrid}>
        {tutorials.map((tutorial) => (
          <TouchableOpacity
            key={tutorial.id}
            style={styles.tutorialCard}
            onPress={() => {
              Alert.alert(
                'Tutorial Coming Soon',
                `The "${tutorial.title}" tutorial will be available in a future update.`
              );
            }}
            activeOpacity={0.7}>
            <View style={[styles.tutorialIcon, {backgroundColor: tutorial.color}]}>
              <Icon name={tutorial.icon} size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.tutorialTitle}>{tutorial.title}</Text>
            <Text style={styles.tutorialDescription}>{tutorial.description}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderQuickActionsSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Get Additional Help</Text>
      
      <View style={styles.quickActionsContainer}>
        {quickActions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.quickActionCard}
            onPress={action.action}
            activeOpacity={0.7}>
            <View style={styles.quickActionIcon}>
              <Icon name={action.icon} size={24} color="#6366F1" />
            </View>
            <View style={styles.quickActionText}>
              <Text style={styles.quickActionTitle}>{action.title}</Text>
              <Text style={styles.quickActionDescription}>{action.description}</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9CA3AF" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderSearchSection = () => (
    <View style={styles.searchSection}>
      <View style={styles.searchCard}>
        <Icon name="search" size={32} color="#6366F1" />
        <Text style={styles.searchTitle}>Still need help?</Text>
        <Text style={styles.searchDescription}>
          Can't find what you're looking for? Try searching our help center or contact support directly.
        </Text>
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={() => Alert.alert('Help Search', 'Advanced help search coming soon!')}
          activeOpacity={0.7}>
          <Text style={styles.searchButtonText}>Search Help Center</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderTutorialsSection()}
        {renderFAQSection()}
        {renderQuickActionsSection()}
        {renderSearchSection()}
        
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
  section: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 20,
    lineHeight: 24,
  },
  tutorialsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tutorialCard: {
    backgroundColor: '#FFFFFF',
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tutorialIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  tutorialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  tutorialDescription: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  faqContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  faqQuestionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  faqAnswerText: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
  },
  quickActionsContainer: {
    gap: 12,
  },
  quickActionCard: {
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
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quickActionText: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  quickActionDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  searchSection: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  searchCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginTop: 12,
    marginBottom: 8,
  },
  searchDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  searchButton: {
    backgroundColor: '#6366F1',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default HelpScreen;
