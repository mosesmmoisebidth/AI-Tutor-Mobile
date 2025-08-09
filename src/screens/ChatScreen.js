import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Modal,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import Voice from '@react-native-voice/voice';
import Tts from 'react-native-tts';
import DocumentPicker from '@react-native-documents/picker';

// Placeholder imports for AI integration
import {
  sendMessageToAgent,
  switchAgent,
  getAgentContext,
} from '../services/AIIntegrationService';
import {playTTSMessage, stopTTS} from '../services/VoiceService';

const {width, height} = Dimensions.get('window');

const ChatScreen = ({navigation, route}) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [currentAgent, setCurrentAgent] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showAgentSwitcher, setShowAgentSwitcher] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [isTTSPlaying, setIsTTSPlaying] = useState(false);
  
  const scrollViewRef = useRef();
  const inputRef = useRef();

  const availableAgents = [
    {
      id: 'math',
      name: 'Math Tutor',
      subject: 'Mathematics',
      color: '#3B82F6',
      icon: 'calculate',
      description: 'I help with algebra, geometry, calculus and more!',
    },
    {
      id: 'science',
      name: 'Science Tutor',
      subject: 'Science',
      color: '#10B981',
      icon: 'science',
      description: 'Physics, chemistry, biology - ask me anything!',
    },
    {
      id: 'language',
      name: 'Language Tutor',
      subject: 'English',
      color: '#8B5CF6',
      icon: 'book',
      description: 'Grammar, writing, literature assistance.',
    },
    {
      id: 'history',
      name: 'History Tutor',
      subject: 'History',
      color: '#F59E0B',
      icon: 'history-edu',
      description: 'World history, geography, and social studies.',
    },
    {
      id: 'motivation',
      name: 'Motivation Agent',
      subject: 'Motivation',
      color: '#EC4899',
      icon: 'psychology',
      description: 'I keep you motivated and focused on your goals!',
    },
  ];

  useEffect(() => {
    initializeChat();
    setupVoice();
    
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
      Tts.stop();
    };
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({animated: true});
    }, 100);
  }, [messages]);

  const initializeChat = () => {
    // Get agent info from navigation params or default to math
    const {agentType, agentName, subject} = route.params || {};
    const initialAgent = availableAgents.find(agent => 
      agent.id === agentType
    ) || availableAgents[0];
    
    setCurrentAgent(initialAgent);
    
    // Add welcome message
    setMessages([
      {
        id: Date.now(),
        text: `Hi! I'm ${initialAgent.name}. ${initialAgent.description} How can I help you today?`,
        sender: 'agent',
        agent: initialAgent,
        timestamp: new Date(),
      },
    ]);
  };

  const setupVoice = () => {
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;
  };

  const onSpeechStart = () => {
    setIsRecording(true);
  };

  const onSpeechEnd = () => {
    setIsRecording(false);
  };

  const onSpeechResults = (e) => {
    if (e.value && e.value.length > 0) {
      setInputText(e.value[0]);
    }
  };

  const onSpeechError = (e) => {
    console.error('Speech recognition error:', e.error);
    setIsRecording(false);
    Alert.alert('Voice Recognition Error', 'Please try again or type your message.');
  };

  const startRecording = async () => {
    try {
      await Voice.start('en-US');
    } catch (error) {
      console.error('Voice start error:', error);
      Alert.alert('Voice Error', 'Unable to start voice recognition.');
    }
  };

  const stopRecording = async () => {
    try {
      await Voice.stop();
    } catch (error) {
      console.error('Voice stop error:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const messageText = inputText.trim();
    setInputText('');
    
    const userMessage = {
      id: Date.now(),
      text: messageText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // TODO: Replace with actual AI service call
      const response = await sendMessageToAgent(currentAgent.id, messageText, messages);
      
      const agentMessage = {
        id: Date.now() + 1,
        text: response || "I understand your question. Let me help you with that! (This is a placeholder response - actual AI integration needed)",
        sender: 'agent',
        agent: currentAgent,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, agentMessage]);
    } catch (error) {
      console.error('Message send error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "I'm having trouble processing your request right now. Please try again.",
        sender: 'agent',
        agent: currentAgent,
        timestamp: new Date(),
        isError: true,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAgentSwitch = async (agent) => {
    if (agent.id === currentAgent.id) {
      setShowAgentSwitcher(false);
      return;
    }

    setCurrentAgent(agent);
    setShowAgentSwitcher(false);

    // Add agent switch message
    const switchMessage = {
      id: Date.now(),
      text: `Hi! I'm ${agent.name}. ${agent.description} How can I assist you?`,
      sender: 'agent',
      agent: agent,
      timestamp: new Date(),
      isSwitch: true,
    };

    setMessages(prev => [...prev, switchMessage]);

    // TODO: Implement context transfer between agents
    try {
      await switchAgent(agent.id, messages);
    } catch (error) {
      console.error('Agent switch error:', error);
    }
  };

  const handleTTSToggle = async (message) => {
    if (isTTSPlaying) {
      await stopTTS();
      setIsTTSPlaying(false);
    } else {
      try {
        await playTTSMessage(message.text);
        setIsTTSPlaying(true);
        
        // Stop TTS when finished (placeholder - implement proper callback)
        setTimeout(() => {
          setIsTTSPlaying(false);
        }, message.text.length * 50); // Rough estimate
      } catch (error) {
        console.error('TTS error:', error);
      }
    }
  };

  const handleImagePicker = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        {text: 'Camera', onPress: () => launchCamera(options, handleImageResult)},
        {text: 'Gallery', onPress: () => launchImageLibrary(options, handleImageResult)},
        {text: 'Cancel', style: 'cancel'},
      ],
      {cancelable: true}
    );
    
    setShowMediaPicker(false);
  };

  const handleDocumentPicker = async () => {
    try {
      const result = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.allFiles],
      });
      
      // TODO: Implement document processing
      console.log('Selected document:', result);
      
      const documentMessage = {
        id: Date.now(),
        text: `📎 Uploaded: ${result.name}`,
        sender: 'user',
        timestamp: new Date(),
        attachment: result,
      };

      setMessages(prev => [...prev, documentMessage]);
    } catch (error) {
      if (!DocumentPicker.isCancel(error)) {
        console.error('Document picker error:', error);
      }
    }
    
    setShowMediaPicker(false);
  };

  const handleImageResult = (response) => {
    if (response.didCancel || response.error) return;

    const asset = response.assets[0];
    const imageMessage = {
      id: Date.now(),
      text: '🖼️ Image uploaded for analysis',
      sender: 'user',
      timestamp: new Date(),
      image: asset,
    };

    setMessages(prev => [...prev, imageMessage]);

    // TODO: Send image to AI for analysis
  };

  const renderMessage = (message) => {
    const isUser = message.sender === 'user';
    const messageTime = message.timestamp.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <View
        key={message.id}
        style={[
          styles.messageContainer,
          isUser ? styles.userMessageContainer : styles.agentMessageContainer,
        ]}>
        
        {!isUser && message.agent && (
          <View style={styles.agentHeader}>
            <View style={[styles.agentBadge, {backgroundColor: message.agent.color}]}>
              <Icon name={message.agent.icon} size={16} color="#FFFFFF" />
            </View>
            <Text style={styles.agentName}>{message.agent.name}</Text>
            {message.isSwitch && (
              <View style={styles.switchBadge}>
                <Text style={styles.switchBadgeText}>Switched</Text>
              </View>
            )}
          </View>
        )}

        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.agentBubble,
            message.isError && styles.errorBubble,
          ]}>
          <Text
            style={[
              styles.messageText,
              isUser ? styles.userMessageText : styles.agentMessageText,
            ]}>
            {message.text}
          </Text>

          {message.image && (
            <View style={styles.imageContainer}>
              <Text style={styles.attachmentText}>📷 Image attached</Text>
            </View>
          )}

          {message.attachment && (
            <View style={styles.attachmentContainer}>
              <Text style={styles.attachmentText}>📎 {message.attachment.name}</Text>
            </View>
          )}
        </View>

        <View style={styles.messageFooter}>
          <Text style={styles.messageTime}>{messageTime}</Text>
          {!isUser && (
            <TouchableOpacity
              style={styles.ttsButton}
              onPress={() => handleTTSToggle(message)}
              activeOpacity={0.7}>
              <Icon 
                name={isTTSPlaying ? 'volume-off' : 'volume-up'} 
                size={16} 
                color="#6B7280" 
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderAgentSwitcher = () => (
    <Modal
      visible={showAgentSwitcher}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAgentSwitcher(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.agentSwitcherModal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Switch AI Tutor</Text>
            <TouchableOpacity
              onPress={() => setShowAgentSwitcher(false)}
              style={styles.closeButton}>
              <Icon name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.agentsList}>
            {availableAgents.map((agent) => (
              <TouchableOpacity
                key={agent.id}
                style={[
                  styles.agentOption,
                  currentAgent?.id === agent.id && styles.currentAgentOption,
                ]}
                onPress={() => handleAgentSwitch(agent)}
                activeOpacity={0.7}>
                <View style={[styles.agentIcon, {backgroundColor: agent.color}]}>
                  <Icon name={agent.icon} size={24} color="#FFFFFF" />
                </View>
                <View style={styles.agentInfo}>
                  <Text style={styles.agentOptionName}>{agent.name}</Text>
                  <Text style={styles.agentOptionDescription}>{agent.description}</Text>
                </View>
                {currentAgent?.id === agent.id && (
                  <Icon name="check-circle" size={24} color={agent.color} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderMediaPicker = () => (
    <Modal
      visible={showMediaPicker}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowMediaPicker(false)}>
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => setShowMediaPicker(false)}>
        <View style={styles.mediaPickerModal}>
          <TouchableOpacity
            style={styles.mediaOption}
            onPress={handleImagePicker}
            activeOpacity={0.7}>
            <Icon name="photo-camera" size={24} color="#6366F1" />
            <Text style={styles.mediaOptionText}>Camera/Gallery</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.mediaOption}
            onPress={handleDocumentPicker}
            activeOpacity={0.7}>
            <Icon name="attach-file" size={24} color="#6366F1" />
            <Text style={styles.mediaOptionText}>Document</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Current Agent Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.agentSwitchButton}
          onPress={() => setShowAgentSwitcher(true)}
          activeOpacity={0.7}>
          {currentAgent && (
            <>
              <View style={[styles.currentAgentBadge, {backgroundColor: currentAgent.color}]}>
                <Icon name={currentAgent.icon} size={20} color="#FFFFFF" />
              </View>
              <View style={styles.currentAgentInfo}>
                <Text style={styles.currentAgentName}>{currentAgent.name}</Text>
                <Text style={styles.currentAgentSubject}>{currentAgent.subject}</Text>
              </View>
              <Icon name="keyboard-arrow-down" size={24} color="#6B7280" />
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.helpButton}
          onPress={() => navigation.navigate('Help')}
          activeOpacity={0.7}>
          <Icon name="help-outline" size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}>
          {messages.map(renderMessage)}
          
          {isLoading && (
            <View style={styles.typingIndicator}>
              <View style={[styles.agentBadge, {backgroundColor: currentAgent?.color || '#6366F1'}]}>
                <Icon name={currentAgent?.icon || 'psychology'} size={16} color="#FFFFFF" />
              </View>
              <View style={styles.typingBubble}>
                <Text style={styles.typingText}>
                  {currentAgent?.name || 'AI Tutor'} is typing...
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Section */}
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.mediaButton}
            onPress={() => setShowMediaPicker(true)}
            activeOpacity={0.7}>
            <Icon name="attach-file" size={24} color="#6B7280" />
          </TouchableOpacity>

          <TextInput
            ref={inputRef}
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask me anything..."
            placeholderTextColor="#9CA3AF"
            multiline
            maxLength={500}
            editable={!isLoading}
          />

          <TouchableOpacity
            style={[styles.voiceButton, isRecording && styles.voiceButtonActive]}
            onPress={isRecording ? stopRecording : startRecording}
            activeOpacity={0.7}>
            <Icon 
              name={isRecording ? 'mic' : 'mic-none'} 
              size={24} 
              color={isRecording ? '#FFFFFF' : '#6B7280'} 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
            activeOpacity={0.7}>
            <Icon name="send" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {renderAgentSwitcher()}
      {renderMediaPicker()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  agentSwitchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  currentAgentBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  currentAgentInfo: {
    flex: 1,
  },
  currentAgentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  currentAgentSubject: {
    fontSize: 14,
    color: '#6B7280',
  },
  helpButton: {
    padding: 8,
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messagesContent: {
    paddingVertical: 16,
  },
  messageContainer: {
    marginBottom: 16,
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  agentMessageContainer: {
    alignItems: 'flex-start',
  },
  agentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  agentBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  agentName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  switchBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  switchBadgeText: {
    fontSize: 10,
    color: '#3B82F6',
    fontWeight: '500',
  },
  messageBubble: {
    maxWidth: width * 0.8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: '#6366F1',
    borderBottomRightRadius: 6,
  },
  agentBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 6,
  },
  errorBubble: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  agentMessageText: {
    color: '#111827',
  },
  imageContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
  },
  attachmentContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
  },
  attachmentText: {
    fontSize: 14,
    color: '#6B7280',
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  messageTime: {
    fontSize: 12,
    color: '#9CA3AF',
    marginRight: 8,
  },
  ttsButton: {
    padding: 4,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  typingBubble: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    borderBottomLeftRadius: 6,
    marginLeft: 8,
  },
  typingText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  mediaButton: {
    padding: 12,
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#F9FAFB',
    maxHeight: 100,
  },
  voiceButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    backgroundColor: '#F3F4F6',
  },
  voiceButtonActive: {
    backgroundColor: '#EF4444',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    backgroundColor: '#6366F1',
  },
  sendButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  agentSwitcherModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.7,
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
  agentsList: {
    paddingHorizontal: 20,
  },
  agentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  currentAgentOption: {
    backgroundColor: '#F8FAFC',
  },
  agentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  agentInfo: {
    flex: 1,
  },
  agentOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  agentOptionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  mediaPickerModal: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 40,
    borderRadius: 12,
    paddingVertical: 12,
  },
  mediaOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  mediaOptionText: {
    fontSize: 16,
    color: '#111827',
    marginLeft: 16,
  },
});

export default ChatScreen;
