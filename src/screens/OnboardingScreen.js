import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {request, PERMISSIONS, RESULTS} from 'react-native-permissions';

const OnboardingScreen = ({navigation}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [userData, setUserData] = useState({
    name: '',
    educationLevel: '',
    preferredLanguage: 'English',
    subjects: [],
    permissions: {
      microphone: false,
      notifications: false,
      camera: false,
    },
  });

  const steps = [
    'Personal Information',
    'Education Setup',
    'Permissions',
    'Subject Selection',
  ];

  const educationLevels = [
    'Elementary School',
    'Middle School',
    'High School',
    'College/University',
    'Graduate School',
    'Professional Development',
  ];

  const availableSubjects = [
    {id: 'math', name: 'Mathematics', icon: 'calculate'},
    {id: 'science', name: 'Science', icon: 'science'},
    {id: 'english', name: 'English/Language Arts', icon: 'book'},
    {id: 'history', name: 'History', icon: 'history-edu'},
    {id: 'programming', name: 'Programming', icon: 'code'},
    {id: 'languages', name: 'Foreign Languages', icon: 'translate'},
    {id: 'art', name: 'Art & Design', icon: 'palette'},
    {id: 'music', name: 'Music', icon: 'music-note'},
  ];

  const requestPermissions = async () => {
    try {
      // Request microphone permission
      const microphoneResult = await request(
        Platform.OS === 'ios' 
          ? PERMISSIONS.IOS.MICROPHONE 
          : PERMISSIONS.ANDROID.RECORD_AUDIO
      );
      
      // Request camera permission
      const cameraResult = await request(
        Platform.OS === 'ios' 
          ? PERMISSIONS.IOS.CAMERA 
          : PERMISSIONS.ANDROID.CAMERA
      );

      setUserData(prev => ({
        ...prev,
        permissions: {
          ...prev.permissions,
          microphone: microphoneResult === RESULTS.GRANTED,
          camera: cameraResult === RESULTS.GRANTED,
          notifications: true, // Will be handled separately
        },
      }));
    } catch (error) {
      console.error('Permission request error:', error);
    }
  };

  const toggleSubject = (subjectId) => {
    setUserData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subjectId)
        ? prev.subjects.filter(id => id !== subjectId)
        : [...prev.subjects, subjectId],
    }));
  };

  const handleNext = async () => {
    if (currentStep === steps.length - 1) {
      // Final step - save data and navigate to main app
      try {
        await AsyncStorage.setItem('userData', JSON.stringify(userData));
        await AsyncStorage.setItem('hasOnboarded', 'true');
        navigation.navigate('Main');
      } catch (error) {
        Alert.alert('Error', 'Failed to save user data. Please try again.');
      }
    } else if (currentStep === 2) {
      // Permissions step
      await requestPermissions();
      setCurrentStep(prev => prev + 1);
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return userData.name.trim().length > 0;
      case 1:
        return userData.educationLevel.length > 0;
      case 2:
        return true; // Permissions are optional
      case 3:
        return userData.subjects.length > 0;
      default:
        return true;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <Icon name="person" size={64} color="#6366F1" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>Tell us about yourself</Text>
            <Text style={styles.stepSubtitle}>
              Let's personalize your learning experience
            </Text>
            
            <TextInput
              style={styles.textInput}
              placeholder="Your Name"
              value={userData.name}
              onChangeText={(text) =>
                setUserData(prev => ({...prev, name: text}))
              }
              placeholderTextColor="#9CA3AF"
            />

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Preferred Language</Text>
              <Picker
                selectedValue={userData.preferredLanguage}
                style={styles.picker}
                onValueChange={(itemValue) =>
                  setUserData(prev => ({...prev, preferredLanguage: itemValue}))
                }>
                <Picker.Item label="English" value="English" />
                <Picker.Item label="Spanish" value="Spanish" />
                <Picker.Item label="French" value="French" />
                <Picker.Item label="German" value="German" />
                <Picker.Item label="Chinese" value="Chinese" />
              </Picker>
            </View>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <Icon name="school" size={64} color="#6366F1" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>Education Level</Text>
            <Text style={styles.stepSubtitle}>
              Help us tailor content to your level
            </Text>
            
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={userData.educationLevel}
                style={styles.picker}
                onValueChange={(itemValue) =>
                  setUserData(prev => ({...prev, educationLevel: itemValue}))
                }>
                <Picker.Item label="Select your education level" value="" />
                {educationLevels.map((level) => (
                  <Picker.Item key={level} label={level} value={level} />
                ))}
              </Picker>
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Icon name="security" size={64} color="#6366F1" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>App Permissions</Text>
            <Text style={styles.stepSubtitle}>
              Allow access for the best learning experience
            </Text>
            
            <View style={styles.permissionsList}>
              <View style={styles.permissionItem}>
                <Icon name="mic" size={32} color="#6366F1" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionTitle}>Microphone Access</Text>
                  <Text style={styles.permissionDescription}>
                    For voice input and speech recognition
                  </Text>
                </View>
              </View>
              
              <View style={styles.permissionItem}>
                <Icon name="camera-alt" size={32} color="#6366F1" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionTitle}>Camera Access</Text>
                  <Text style={styles.permissionDescription}>
                    For uploading images and handwritten notes
                  </Text>
                </View>
              </View>
              
              <View style={styles.permissionItem}>
                <Icon name="notifications" size={32} color="#6366F1" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionTitle}>Notifications</Text>
                  <Text style={styles.permissionDescription}>
                    For study reminders and progress updates
                  </Text>
                </View>
              </View>
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Icon name="library-books" size={64} color="#6366F1" style={styles.stepIcon} />
            <Text style={styles.stepTitle}>Select Subjects</Text>
            <Text style={styles.stepSubtitle}>
              Choose the subjects you'd like to learn
            </Text>
            
            <View style={styles.subjectsGrid}>
              {availableSubjects.map((subject) => (
                <TouchableOpacity
                  key={subject.id}
                  style={[
                    styles.subjectCard,
                    userData.subjects.includes(subject.id) && styles.subjectCardSelected,
                  ]}
                  onPress={() => toggleSubject(subject.id)}
                  activeOpacity={0.7}>
                  <Icon 
                    name={subject.icon} 
                    size={32} 
                    color={userData.subjects.includes(subject.id) ? '#FFFFFF' : '#6366F1'} 
                  />
                  <Text 
                    style={[
                      styles.subjectName,
                      userData.subjects.includes(subject.id) && styles.subjectNameSelected,
                    ]}>
                    {subject.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          Step {currentStep + 1} of {steps.length}
        </Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              {width: `${((currentStep + 1) / steps.length) * 100}%`}
            ]} 
          />
        </View>
      </View>

      <ScrollView style={styles.content}>
        {renderStepContent()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        {currentStep > 0 && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}>
            <Icon name="arrow-back" size={24} color="#6366F1" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[
            styles.nextButton,
            !isStepValid() && styles.nextButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={!isStepValid()}
          activeOpacity={0.7}>
          <Text style={styles.nextButtonText}>
            {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
          </Text>
          <Icon name="arrow-forward" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  progressContainer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  stepContent: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  stepIcon: {
    marginBottom: 24,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 24,
  },
  textInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  pickerContainer: {
    width: '100%',
    marginTop: 16,
  },
  pickerLabel: {
    fontSize: 16,
    color: '#374151',
    marginBottom: 8,
    fontWeight: '500',
  },
  picker: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  permissionsList: {
    width: '100%',
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    marginBottom: 12,
  },
  permissionText: {
    flex: 1,
    marginLeft: 16,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  permissionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  subjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  subjectCard: {
    width: '48%',
    aspectRatio: 1.2,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  subjectCardSelected: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  subjectName: {
    fontSize: 12,
    color: '#374151',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
  subjectNameSelected: {
    color: '#FFFFFF',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: '#6366F1',
    marginLeft: 8,
    fontWeight: '500',
  },
  nextButton: {
    flexDirection: 'row',
    backgroundColor: '#6366F1',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  nextButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginRight: 8,
    fontWeight: '600',
  },
});

export default OnboardingScreen;
