import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
  Dimensions,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import * as Progress from 'react-native-progress';

import {generateAssessment} from '../services/AIIntegrationService';

const {width, height} = Dimensions.get('window');

const AssessmentScreen = ({navigation, route}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [textAnswer, setTextAnswer] = useState('');

  const {subject = 'math', difficulty = 'medium'} = route.params || {};

  useEffect(() => {
    loadAssessment();
  }, []);

  useEffect(() => {
    if (assessment && !showResults) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            submitAssessment();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [assessment, showResults]);

  const loadAssessment = async () => {
    try {
      setLoading(true);
      const assessmentData = await generateAssessment(subject, difficulty, 5);
      setAssessment(assessmentData);
      setTimeRemaining(assessmentData.estimatedTime * 60); // Convert to seconds
    } catch (error) {
      console.error('Error loading assessment:', error);
      Alert.alert('Error', 'Failed to load assessment. Please try again.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleTextAnswer = (questionId, text) => {
    setTextAnswer(text);
    setAnswers(prev => ({
      ...prev,
      [questionId]: text.trim(),
    }));
  };

  const nextQuestion = () => {
    if (currentQuestion < assessment.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setTextAnswer('');
    } else {
      submitAssessment();
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
      const prevQuestionId = assessment.questions[currentQuestion - 1].id;
      setTextAnswer(answers[prevQuestionId] || '');
    }
  };

  const submitAssessment = () => {
    Alert.alert(
      'Submit Assessment',
      'Are you sure you want to submit? You cannot change answers after submission.',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Submit', onPress: processResults},
      ]
    );
  };

  const processResults = () => {
    let correctAnswers = 0;
    const detailedResults = [];

    assessment.questions.forEach((question) => {
      const userAnswer = answers[question.id];
      let isCorrect = false;

      if (question.type === 'multiple-choice') {
        isCorrect = userAnswer === question.correct;
      } else if (question.type === 'text') {
        // Simple text matching - in real implementation, use AI to evaluate
        isCorrect = userAnswer?.toLowerCase().includes(question.correctAnswer?.toLowerCase());
      }

      if (isCorrect) correctAnswers++;

      detailedResults.push({
        ...question,
        userAnswer,
        isCorrect,
      });
    });

    const score = Math.round((correctAnswers / assessment.questions.length) * 100);
    
    setResults({
      score,
      correctAnswers,
      totalQuestions: assessment.questions.length,
      detailedResults,
      timeTaken: (assessment.estimatedTime * 60) - timeRemaining,
    });
    
    setShowResults(true);
  };

  const restartAssessment = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setTextAnswer('');
    setShowResults(false);
    setResults(null);
    loadAssessment();
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const renderQuestion = (question) => {
    const userAnswer = answers[question.id];

    switch (question.type) {
      case 'multiple-choice':
        return (
          <View style={styles.questionContainer}>
            <Text style={styles.questionText}>{question.question}</Text>
            <View style={styles.optionsContainer}>
              {question.options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionButton,
                    userAnswer === index && styles.selectedOption,
                  ]}
                  onPress={() => handleAnswer(question.id, index)}
                  activeOpacity={0.7}>
                  <View style={styles.optionContent}>
                    <View style={[
                      styles.optionRadio,
                      userAnswer === index && styles.selectedRadio,
                    ]} />
                    <Text style={[
                      styles.optionText,
                      userAnswer === index && styles.selectedOptionText,
                    ]}>
                      {option}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'text':
      case 'short-answer':
        return (
          <View style={styles.questionContainer}>
            <Text style={styles.questionText}>{question.question}</Text>
            <TextInput
              style={styles.textInput}
              value={textAnswer}
              onChangeText={(text) => handleTextAnswer(question.id, text)}
              placeholder="Type your answer here..."
              placeholderTextColor="#9CA3AF"
              multiline={question.type === 'text'}
              numberOfLines={question.type === 'text' ? 4 : 1}
            />
          </View>
        );

      case 'numeric':
        return (
          <View style={styles.questionContainer}>
            <Text style={styles.questionText}>{question.question}</Text>
            <TextInput
              style={styles.numericInput}
              value={textAnswer}
              onChangeText={(text) => handleTextAnswer(question.id, text)}
              placeholder="Enter number"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>
        );

      default:
        return null;
    }
  };

  const renderResults = () => {
    const getScoreColor = (score) => {
      if (score >= 80) return '#10B981';
      if (score >= 60) return '#F59E0B';
      return '#EF4444';
    };

    const getScoreMessage = (score) => {
      if (score >= 90) return 'Excellent! Outstanding performance! 🌟';
      if (score >= 80) return 'Great job! You\'re doing really well! 👏';
      if (score >= 70) return 'Good work! Keep practicing to improve further! 👍';
      if (score >= 60) return 'Not bad! A bit more practice will help! 📚';
      return 'Don\'t worry! Learning takes time. Keep going! 💪';
    };

    return (
      <ScrollView style={styles.resultsContainer}>
        <View style={styles.scoreCard}>
          <LinearGradient
            colors={[getScoreColor(results.score), getScoreColor(results.score) + '80']}
            style={styles.scoreGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}>
            <Text style={styles.scoreTitle}>Your Score</Text>
            <Text style={styles.scoreValue}>{results.score}%</Text>
            <Text style={styles.scoreDetails}>
              {results.correctAnswers} out of {results.totalQuestions} correct
            </Text>
          </LinearGradient>
        </View>

        <View style={styles.messageCard}>
          <Text style={styles.messageText}>{getScoreMessage(results.score)}</Text>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Performance Details</Text>
          
          <View style={styles.statRow}>
            <Icon name="timer" size={20} color="#6366F1" />
            <Text style={styles.statLabel}>Time Taken:</Text>
            <Text style={styles.statValue}>{formatTime(results.timeTaken)}</Text>
          </View>
          
          <View style={styles.statRow}>
            <Icon name="check-circle" size={20} color="#10B981" />
            <Text style={styles.statLabel}>Correct Answers:</Text>
            <Text style={styles.statValue}>{results.correctAnswers}</Text>
          </View>
          
          <View style={styles.statRow}>
            <Icon name="cancel" size={20} color="#EF4444" />
            <Text style={styles.statLabel}>Incorrect Answers:</Text>
            <Text style={styles.statValue}>{results.totalQuestions - results.correctAnswers}</Text>
          </View>
        </View>

        <View style={styles.questionReviewCard}>
          <Text style={styles.reviewTitle}>Question Review</Text>
          {results.detailedResults.map((question, index) => (
            <TouchableOpacity
              key={question.id}
              style={[
                styles.reviewItem,
                question.isCorrect ? styles.correctReview : styles.incorrectReview,
              ]}
              onPress={() => setShowExplanation(question)}
              activeOpacity={0.7}>
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewQuestionNumber}>Q{index + 1}</Text>
                <Icon
                  name={question.isCorrect ? 'check-circle' : 'cancel'}
                  size={24}
                  color={question.isCorrect ? '#10B981' : '#EF4444'}
                />
              </View>
              <Text style={styles.reviewQuestionText} numberOfLines={2}>
                {question.question}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.actionsCard}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={restartAssessment}
            activeOpacity={0.7}>
            <Icon name="refresh" size={24} color="#FFFFFF" />
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Icon name="arrow-forward" size={24} color="#6366F1" />
            <Text style={styles.continueButtonText}>Continue Learning</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  const renderExplanationModal = () => (
    <Modal
      visible={!!showExplanation}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowExplanation(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.explanationModal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Explanation</Text>
            <TouchableOpacity
              onPress={() => setShowExplanation(false)}
              style={styles.closeButton}>
              <Icon name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {showExplanation && (
            <ScrollView style={styles.explanationContent}>
              <Text style={styles.explanationQuestion}>
                {showExplanation.question}
              </Text>
              
              <View style={styles.answerSection}>
                <Text style={styles.answerLabel}>Your Answer:</Text>
                <Text style={[
                  styles.answerText,
                  showExplanation.isCorrect ? styles.correctAnswer : styles.incorrectAnswer,
                ]}>
                  {showExplanation.type === 'multiple-choice'
                    ? showExplanation.options[showExplanation.userAnswer] || 'No answer'
                    : showExplanation.userAnswer || 'No answer'}
                </Text>
              </View>

              {!showExplanation.isCorrect && (
                <View style={styles.answerSection}>
                  <Text style={styles.answerLabel}>Correct Answer:</Text>
                  <Text style={styles.correctAnswerText}>
                    {showExplanation.type === 'multiple-choice'
                      ? showExplanation.options[showExplanation.correct]
                      : showExplanation.correctAnswer}
                  </Text>
                </View>
              )}

              <View style={styles.explanationSection}>
                <Text style={styles.explanationLabel}>Explanation:</Text>
                <Text style={styles.explanationText}>
                  {showExplanation.explanation || 'Detailed explanation will be provided by AI tutor.'}
                </Text>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Icon name="psychology" size={64} color="#6366F1" />
          <Text style={styles.loadingText}>Preparing your assessment...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showResults) {
    return (
      <SafeAreaView style={styles.container}>
        {renderResults()}
        {renderExplanationModal()}
      </SafeAreaView>
    );
  }

  const question = assessment.questions[currentQuestion];
  const progress = (currentQuestion + 1) / assessment.questions.length;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.progressSection}>
          <Text style={styles.progressText}>
            Question {currentQuestion + 1} of {assessment.questions.length}
          </Text>
          <Progress.Bar
            progress={progress}
            width={width - 32}
            height={6}
            color="#6366F1"
            unfilledColor="#E5E7EB"
            borderWidth={0}
            style={styles.progressBar}
          />
        </View>
        
        <View style={styles.timerSection}>
          <Icon name="timer" size={20} color="#EF4444" />
          <Text style={styles.timerText}>{formatTime(timeRemaining)}</Text>
        </View>
      </View>

      {/* Question Content */}
      <ScrollView style={styles.content}>
        {renderQuestion(question)}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.navigationContainer}>
        <TouchableOpacity
          style={[
            styles.navButton,
            styles.previousButton,
            currentQuestion === 0 && styles.disabledButton,
          ]}
          onPress={previousQuestion}
          disabled={currentQuestion === 0}
          activeOpacity={0.7}>
          <Icon name="arrow-back" size={24} color={currentQuestion === 0 ? '#9CA3AF' : '#6366F1'} />
          <Text style={[
            styles.navButtonText,
            currentQuestion === 0 && styles.disabledButtonText,
          ]}>
            Previous
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navButton,
            styles.nextButton,
            !answers[question.id] && styles.disabledButton,
          ]}
          onPress={currentQuestion === assessment.questions.length - 1 ? submitAssessment : nextQuestion}
          disabled={!answers[question.id]}
          activeOpacity={0.7}>
          <Text style={[
            styles.navButtonText,
            styles.nextButtonText,
            !answers[question.id] && styles.disabledButtonText,
          ]}>
            {currentQuestion === assessment.questions.length - 1 ? 'Submit' : 'Next'}
          </Text>
          <Icon 
            name={currentQuestion === assessment.questions.length - 1 ? 'send' : 'arrow-forward'} 
            size={24} 
            color={!answers[question.id] ? '#9CA3AF' : '#FFFFFF'} 
          />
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
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  progressSection: {
    marginBottom: 12,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    alignSelf: 'center',
  },
  timerSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  questionContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 28,
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
  },
  selectedOption: {
    borderColor: '#6366F1',
    backgroundColor: '#EEF2FF',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    marginRight: 12,
  },
  selectedRadio: {
    borderColor: '#6366F1',
    backgroundColor: '#6366F1',
  },
  optionText: {
    fontSize: 16,
    color: '#374151',
    flex: 1,
  },
  selectedOptionText: {
    color: '#6366F1',
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#F9FAFB',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  numericInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 16,
    fontSize: 18,
    color: '#111827',
    backgroundColor: '#F9FAFB',
    textAlign: 'center',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  previousButton: {
    backgroundColor: '#F3F4F6',
  },
  nextButton: {
    backgroundColor: '#6366F1',
  },
  disabledButton: {
    backgroundColor: '#F3F4F6',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginHorizontal: 8,
  },
  nextButtonText: {
    color: '#FFFFFF',
  },
  disabledButtonText: {
    color: '#9CA3AF',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  scoreCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  scoreGradient: {
    padding: 32,
    alignItems: 'center',
  },
  scoreTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 8,
    opacity: 0.9,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  scoreDetails: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  messageText: {
    fontSize: 16,
    color: '#111827',
    textAlign: 'center',
    fontWeight: '500',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 16,
    color: '#6B7280',
    flex: 1,
    marginLeft: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  questionReviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reviewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  reviewItem: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  correctReview: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
  },
  incorrectReview: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewQuestionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  reviewQuestionText: {
    fontSize: 14,
    color: '#374151',
  },
  actionsCard: {
    gap: 12,
    marginBottom: 20,
  },
  retryButton: {
    flexDirection: 'row',
    backgroundColor: '#6366F1',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  continueButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  explanationModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  closeButton: {
    padding: 4,
  },
  explanationContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  explanationQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  answerSection: {
    marginBottom: 16,
  },
  answerLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  answerText: {
    fontSize: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  correctAnswer: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
    color: '#065F46',
  },
  incorrectAnswer: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
    color: '#991B1B',
  },
  correctAnswerText: {
    fontSize: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#10B981',
    color: '#065F46',
  },
  explanationSection: {
    marginBottom: 16,
  },
  explanationLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
});

export default AssessmentScreen;
