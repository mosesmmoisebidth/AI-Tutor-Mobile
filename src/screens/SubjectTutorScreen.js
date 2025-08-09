import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const SubjectTutorScreen = ({navigation, route}) => {
  const {subject = 'math'} = route.params || {};

  const handleStartChat = () => {
    navigation.navigate('Chat', {
      agentType: subject,
      agentName: `${subject.charAt(0).toUpperCase() + subject.slice(1)} Tutor`,
      subject: subject,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Icon name="construction" size={80} color="#6366F1" />
        <Text style={styles.title}>Subject Tutor Screen</Text>
        <Text style={styles.subtitle}>
          This screen would show specialized content and exercises for {subject}.
        </Text>
        <Text style={styles.description}>
          Features would include:
          {'\n'}• Interactive lessons and tutorials
          {'\n'}• Practice problems and exercises
          {'\n'}• Step-by-step problem solving
          {'\n'}• Visual aids and diagrams
          {'\n'}• Progress tracking per topic
        </Text>
        
        <TouchableOpacity
          style={styles.chatButton}
          onPress={handleStartChat}
          activeOpacity={0.7}>
          <Text style={styles.chatButtonText}>Start Chat with {subject.charAt(0).toUpperCase() + subject.slice(1)} Tutor</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 32,
  },
  chatButton: {
    backgroundColor: '#6366F1',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  chatButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

export default SubjectTutorScreen;
