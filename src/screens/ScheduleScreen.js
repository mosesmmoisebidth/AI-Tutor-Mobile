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
} from 'react-native';
import {Calendar, CalendarList, Agenda} from 'react-native-calendars';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';

import {scheduleStudyReminder} from '../services/NotificationService';

const {width} = Dimensions.get('window');

const ScheduleScreen = ({navigation}) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar', 'agenda'
  const [showAddModal, setShowAddModal] = useState(false);
  const [sessions, setSessions] = useState({});
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [selectedSubject, setSelectedSubject] = useState('math');

  const subjects = [
    {id: 'math', name: 'Mathematics', color: '#3B82F6', icon: 'calculate'},
    {id: 'science', name: 'Science', color: '#10B981', icon: 'science'},
    {id: 'english', name: 'English', color: '#8B5CF6', icon: 'book'},
    {id: 'history', name: 'History', color: '#F59E0B', icon: 'history-edu'},
    {id: 'programming', name: 'Programming', color: '#6366F1', icon: 'code'},
  ];

  useEffect(() => {
    loadSessions();
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
  }, []);

  const loadSessions = async () => {
    // TODO: Replace with actual data loading
    const mockSessions = {
      '2024-01-15': [
        {
          id: 1,
          title: 'Math Study Session',
          subject: 'math',
          time: '14:00',
          duration: 60,
          type: 'study',
          tutor: 'Math Tutor',
        },
        {
          id: 2,
          title: 'Science Quiz',
          subject: 'science',
          time: '16:30',
          duration: 30,
          type: 'assessment',
          tutor: 'Science Tutor',
        },
      ],
      '2024-01-16': [
        {
          id: 3,
          title: 'English Practice',
          subject: 'english',
          time: '10:00',
          duration: 45,
          type: 'practice',
          tutor: 'English Tutor',
        },
      ],
    };
    setSessions(mockSessions);
  };

  const getMarkedDates = () => {
    const marked = {};
    
    Object.keys(sessions).forEach(date => {
      const daysSessions = sessions[date];
      const dots = daysSessions.map(session => {
        const subject = subjects.find(s => s.id === session.subject);
        return {
          key: session.id,
          color: subject?.color || '#6366F1',
        };
      });
      
      marked[date] = {
        dots: dots.slice(0, 3), // Limit to 3 dots max
      };
    });

    // Mark selected date
    if (selectedDate) {
      marked[selectedDate] = {
        ...marked[selectedDate],
        selected: true,
        selectedColor: '#6366F1',
      };
    }

    return marked;
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date.dateString);
  };

  const handleAddSession = () => {
    if (!selectedDate) {
      Alert.alert('Please select a date first');
      return;
    }
    setShowAddModal(true);
  };

  const createSession = async () => {
    if (!selectedDate || !selectedTime || !selectedSubject) {
      Alert.alert('Please fill in all fields');
      return;
    }

    const subject = subjects.find(s => s.id === selectedSubject);
    const timeString = selectedTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const newSession = {
      id: Date.now(),
      title: `${subject.name} Study Session`,
      subject: selectedSubject,
      time: timeString,
      duration: 60,
      type: 'study',
      tutor: `${subject.name} Tutor`,
    };

    // Add to sessions
    const updatedSessions = {...sessions};
    if (!updatedSessions[selectedDate]) {
      updatedSessions[selectedDate] = [];
    }
    updatedSessions[selectedDate].push(newSession);
    setSessions(updatedSessions);

    // Schedule notification
    try {
      const sessionDateTime = new Date(`${selectedDate}T${timeString}`);
      await scheduleStudyReminder(subject.name, sessionDateTime);
    } catch (error) {
      console.error('Error scheduling reminder:', error);
    }

    setShowAddModal(false);
    Alert.alert('Session scheduled!', 'A reminder has been set for your study session.');
  };

  const deleteSession = (sessionId, date) => {
    Alert.alert(
      'Delete Session',
      'Are you sure you want to delete this study session?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedSessions = {...sessions};
            updatedSessions[date] = updatedSessions[date].filter(s => s.id !== sessionId);
            if (updatedSessions[date].length === 0) {
              delete updatedSessions[date];
            }
            setSessions(updatedSessions);
          }
        },
      ]
    );
  };

  const startSession = (session) => {
    navigation.navigate('Chat', {
      agentType: session.subject,
      agentName: session.tutor,
      subject: session.subject,
    });
  };

  const renderCalendarView = () => (
    <View style={styles.calendarContainer}>
      <Calendar
        current={selectedDate}
        onDayPress={handleDateSelect}
        markedDates={getMarkedDates()}
        markingType={'multi-dot'}
        theme={{
          backgroundColor: '#FFFFFF',
          calendarBackground: '#FFFFFF',
          textSectionTitleColor: '#6B7280',
          dayTextColor: '#111827',
          todayTextColor: '#6366F1',
          selectedDayTextColor: '#FFFFFF',
          monthTextColor: '#111827',
          selectedDayBackgroundColor: '#6366F1',
          arrowColor: '#6366F1',
          textDisabledColor: '#D1D5DB',
          dotColor: '#6366F1',
          selectedDotColor: '#FFFFFF',
        }}
      />
      
      {selectedDate && (
        <View style={styles.selectedDateSessions}>
          <View style={styles.sessionHeader}>
            <Text style={styles.sessionHeaderText}>
              Sessions for {new Date(selectedDate).toLocaleDateString()}
            </Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddSession}
              activeOpacity={0.7}>
              <Icon name="add" size={24} color="#6366F1" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.sessionsList}>
            {sessions[selectedDate] ? (
              sessions[selectedDate].map((session) => renderSessionCard(session, selectedDate))
            ) : (
              <View style={styles.emptyState}>
                <Icon name="event-available" size={48} color="#9CA3AF" />
                <Text style={styles.emptyText}>No sessions scheduled</Text>
                <TouchableOpacity
                  style={styles.addSessionButton}
                  onPress={handleAddSession}
                  activeOpacity={0.7}>
                  <Text style={styles.addSessionText}>Schedule a session</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );

  const renderAgendaView = () => (
    <Agenda
      items={sessions}
      loadItemsForMonth={() => {}}
      selected={selectedDate}
      renderItem={(item) => renderAgendaItem(item)}
      renderEmptyDate={() => renderEmptyDate()}
      rowHasChanged={(r1, r2) => r1.id !== r2.id}
      theme={{
        backgroundColor: '#F9FAFB',
        calendarBackground: '#FFFFFF',
        textSectionTitleColor: '#6B7280',
        dayTextColor: '#111827',
        todayTextColor: '#6366F1',
        selectedDayTextColor: '#FFFFFF',
        monthTextColor: '#111827',
        selectedDayBackgroundColor: '#6366F1',
        arrowColor: '#6366F1',
        agendaKnobColor: '#6366F1',
      }}
    />
  );

  const renderSessionCard = (session, date) => {
    const subject = subjects.find(s => s.id === session.subject);
    
    return (
      <View key={session.id} style={styles.sessionCard}>
        <View style={styles.sessionContent}>
          <View style={[styles.sessionIcon, {backgroundColor: subject?.color}]}>
            <Icon name={subject?.icon || 'book'} size={20} color="#FFFFFF" />
          </View>
          
          <View style={styles.sessionDetails}>
            <Text style={styles.sessionTitle}>{session.title}</Text>
            <Text style={styles.sessionTime}>{session.time} • {session.duration} min</Text>
            <Text style={styles.sessionTutor}>with {session.tutor}</Text>
          </View>
        </View>

        <View style={styles.sessionActions}>
          <TouchableOpacity
            style={styles.startSessionButton}
            onPress={() => startSession(session)}
            activeOpacity={0.7}>
            <Text style={styles.startSessionText}>Start</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteSession(session.id, date)}
            activeOpacity={0.7}>
            <Icon name="delete" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderAgendaItem = (item) => {
    const subject = subjects.find(s => s.id === item.subject);
    
    return (
      <TouchableOpacity 
        style={styles.agendaItem}
        onPress={() => startSession(item)}
        activeOpacity={0.7}>
        <View style={[styles.agendaIcon, {backgroundColor: subject?.color}]}>
          <Icon name={subject?.icon || 'book'} size={16} color="#FFFFFF" />
        </View>
        <View style={styles.agendaContent}>
          <Text style={styles.agendaTitle}>{item.title}</Text>
          <Text style={styles.agendaTime}>{item.time}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyDate = () => (
    <View style={styles.emptyDate}>
      <Text style={styles.emptyDateText}>No sessions</Text>
    </View>
  );

  const renderAddModal = () => (
    <Modal
      visible={showAddModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAddModal(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Schedule Study Session</Text>
            <TouchableOpacity
              onPress={() => setShowAddModal(false)}
              style={styles.closeButton}>
              <Icon name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <Text style={styles.fieldLabel}>Date</Text>
            <Text style={styles.selectedDateText}>
              {new Date(selectedDate).toLocaleDateString()}
            </Text>

            <Text style={styles.fieldLabel}>Time</Text>
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => setShowTimePicker(true)}
              activeOpacity={0.7}>
              <Icon name="schedule" size={20} color="#6366F1" />
              <Text style={styles.timeButtonText}>
                {selectedTime.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
              </Text>
            </TouchableOpacity>

            <Text style={styles.fieldLabel}>Subject</Text>
            <View style={styles.subjectGrid}>
              {subjects.map((subject) => (
                <TouchableOpacity
                  key={subject.id}
                  style={[
                    styles.subjectOption,
                    selectedSubject === subject.id && styles.selectedSubject,
                  ]}
                  onPress={() => setSelectedSubject(subject.id)}
                  activeOpacity={0.7}>
                  <Icon 
                    name={subject.icon} 
                    size={20} 
                    color={selectedSubject === subject.id ? '#FFFFFF' : subject.color} 
                  />
                  <Text style={[
                    styles.subjectOptionText,
                    selectedSubject === subject.id && styles.selectedSubjectText,
                  ]}>
                    {subject.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowAddModal(false)}
              activeOpacity={0.7}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.createButton}
              onPress={createSession}
              activeOpacity={0.7}>
              <Text style={styles.createButtonText}>Schedule Session</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {showTimePicker && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          is24Hour={false}
          onChange={(event, time) => {
            setShowTimePicker(false);
            if (time) {
              setSelectedTime(time);
            }
          }}
        />
      )}
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* View Mode Toggle */}
      <View style={styles.viewToggle}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            viewMode === 'calendar' && styles.activeToggle,
          ]}
          onPress={() => setViewMode('calendar')}
          activeOpacity={0.7}>
          <Icon 
            name="calendar-today" 
            size={20} 
            color={viewMode === 'calendar' ? '#FFFFFF' : '#6366F1'} 
          />
          <Text style={[
            styles.toggleText,
            viewMode === 'calendar' && styles.activeToggleText,
          ]}>
            Calendar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.toggleButton,
            viewMode === 'agenda' && styles.activeToggle,
          ]}
          onPress={() => setViewMode('agenda')}
          activeOpacity={0.7}>
          <Icon 
            name="list" 
            size={20} 
            color={viewMode === 'agenda' ? '#FFFFFF' : '#6366F1'} 
          />
          <Text style={[
            styles.toggleText,
            viewMode === 'agenda' && styles.activeToggleText,
          ]}>
            Agenda
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {viewMode === 'calendar' ? renderCalendarView() : renderAgendaView()}
      
      {/* Add Modal */}
      {renderAddModal()}

      {/* Floating Add Button for Agenda View */}
      {viewMode === 'agenda' && (
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={handleAddSession}
          activeOpacity={0.7}>
          <Icon name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: '#6366F1',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6366F1',
    marginLeft: 6,
  },
  activeToggleText: {
    color: '#FFFFFF',
  },
  calendarContainer: {
    flex: 1,
  },
  selectedDateSessions: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sessionHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  addButton: {
    padding: 8,
  },
  sessionsList: {
    flex: 1,
    padding: 16,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sessionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sessionDetails: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  sessionTime: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  sessionTutor: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  sessionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  startSessionButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  startSessionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  deleteButton: {
    padding: 6,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 16,
  },
  addSessionButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addSessionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  agendaItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  agendaIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  agendaContent: {
    flex: 1,
  },
  agendaTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  agendaTime: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  emptyDate: {
    height: 15,
    flex: 1,
    paddingTop: 30,
    alignItems: 'center',
  },
  emptyDateText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  floatingButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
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
  modalBody: {
    padding: 20,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 8,
    marginTop: 16,
  },
  selectedDateText: {
    fontSize: 16,
    color: '#6366F1',
    fontWeight: '500',
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  timeButtonText: {
    fontSize: 16,
    color: '#111827',
    marginLeft: 8,
    fontWeight: '500',
  },
  subjectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  subjectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedSubject: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  subjectOptionText: {
    fontSize: 14,
    color: '#111827',
    marginLeft: 6,
    fontWeight: '500',
  },
  selectedSubjectText: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
  },
  createButton: {
    flex: 2,
    backgroundColor: '#6366F1',
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
    alignItems: 'center',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ScheduleScreen;
