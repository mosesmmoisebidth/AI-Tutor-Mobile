/**
 * Voice Service
 * 
 * Handles Text-to-Speech (TTS) and Speech Recognition functionality
 */

import Tts from 'react-native-tts';
import Voice from '@react-native-voice/voice';

// TTS Configuration
export const initializeTTS = async () => {
  try {
    // Set TTS language
    await Tts.setDefaultLanguage('en-US');
    
    // Set TTS rate (0.5 = slow, 1.0 = normal, 2.0 = fast)
    await Tts.setDefaultRate(0.6);
    
    // Set TTS pitch
    await Tts.setDefaultPitch(1.0);
    
    console.log('TTS initialized successfully');
    return true;
  } catch (error) {
    console.error('TTS initialization failed:', error);
    return false;
  }
};

// Play TTS message
export const playTTSMessage = async (text, options = {}) => {
  try {
    const {
      rate = 0.6,
      pitch = 1.0,
      language = 'en-US'
    } = options;
    
    // Stop any currently playing TTS
    await stopTTS();
    
    // Set voice properties
    await Tts.setDefaultRate(rate);
    await Tts.setDefaultPitch(pitch);
    await Tts.setDefaultLanguage(language);
    
    // Speak the text
    await Tts.speak(text);
    
    return true;
  } catch (error) {
    console.error('TTS playback failed:', error);
    throw error;
  }
};

// Stop TTS
export const stopTTS = async () => {
  try {
    await Tts.stop();
    return true;
  } catch (error) {
    console.error('Failed to stop TTS:', error);
    return false;
  }
};

// Pause TTS
export const pauseTTS = async () => {
  try {
    await Tts.pause();
    return true;
  } catch (error) {
    console.error('Failed to pause TTS:', error);
    return false;
  }
};

// Resume TTS
export const resumeTTS = async () => {
  try {
    await Tts.resume();
    return true;
  } catch (error) {
    console.error('Failed to resume TTS:', error);
    return false;
  }
};

// Get available voices
export const getAvailableVoices = async () => {
  try {
    const voices = await Tts.voices();
    return voices;
  } catch (error) {
    console.error('Failed to get voices:', error);
    return [];
  }
};

// Set TTS voice
export const setTTSVoice = async (voiceId) => {
  try {
    await Tts.setDefaultVoice(voiceId);
    return true;
  } catch (error) {
    console.error('Failed to set TTS voice:', error);
    return false;
  }
};

// Speech Recognition Configuration
export const initializeSpeechRecognition = () => {
  try {
    Voice.onSpeechStart = (e) => {
      console.log('Speech recognition started');
    };
    
    Voice.onSpeechRecognized = (e) => {
      console.log('Speech recognized');
    };
    
    Voice.onSpeechEnd = (e) => {
      console.log('Speech recognition ended');
    };
    
    Voice.onSpeechError = (e) => {
      console.error('Speech recognition error:', e.error);
    };
    
    Voice.onSpeechResults = (e) => {
      console.log('Speech results:', e.value);
    };
    
    Voice.onSpeechPartialResults = (e) => {
      console.log('Speech partial results:', e.value);
    };
    
    Voice.onSpeechVolumeChanged = (e) => {
      console.log('Speech volume:', e.value);
    };
    
    console.log('Speech recognition initialized');
    return true;
  } catch (error) {
    console.error('Speech recognition initialization failed:', error);
    return false;
  }
};

// Start speech recognition
export const startSpeechRecognition = async (language = 'en-US') => {
  try {
    await Voice.start(language);
    return true;
  } catch (error) {
    console.error('Failed to start speech recognition:', error);
    throw error;
  }
};

// Stop speech recognition
export const stopSpeechRecognition = async () => {
  try {
    await Voice.stop();
    return true;
  } catch (error) {
    console.error('Failed to stop speech recognition:', error);
    return false;
  }
};

// Cancel speech recognition
export const cancelSpeechRecognition = async () => {
  try {
    await Voice.cancel();
    return true;
  } catch (error) {
    console.error('Failed to cancel speech recognition:', error);
    return false;
  }
};

// Destroy speech recognition
export const destroySpeechRecognition = async () => {
  try {
    await Voice.destroy();
    Voice.removeAllListeners();
    return true;
  } catch (error) {
    console.error('Failed to destroy speech recognition:', error);
    return false;
  }
};

// Check if speech recognition is available
export const isSpeechRecognitionAvailable = async () => {
  try {
    return await Voice.isAvailable();
  } catch (error) {
    console.error('Failed to check speech recognition availability:', error);
    return false;
  }
};

// Get supported languages for speech recognition
export const getSupportedLanguages = async () => {
  try {
    const languages = await Voice.getSupportedLocales();
    return languages;
  } catch (error) {
    console.error('Failed to get supported languages:', error);
    return [];
  }
};

// TTS Event Handlers (optional - can be used for UI updates)
export const setupTTSListeners = (callbacks = {}) => {
  const {
    onStart = () => {},
    onFinish = () => {},
    onProgress = () => {},
    onError = () => {},
    onCancel = () => {},
  } = callbacks;
  
  Tts.addEventListener('tts-start', onStart);
  Tts.addEventListener('tts-finish', onFinish);
  Tts.addEventListener('tts-progress', onProgress);
  Tts.addEventListener('tts-error', onError);
  Tts.addEventListener('tts-cancel', onCancel);
  
  return () => {
    Tts.removeAllListeners();
  };
};

// Voice Service initialization (call this in your app's initialization)
export const initializeVoiceService = async () => {
  try {
    await initializeTTS();
    initializeSpeechRecognition();
    console.log('Voice Service initialized successfully');
    return true;
  } catch (error) {
    console.error('Voice Service initialization failed:', error);
    return false;
  }
};

export default {
  initializeTTS,
  playTTSMessage,
  stopTTS,
  pauseTTS,
  resumeTTS,
  getAvailableVoices,
  setTTSVoice,
  initializeSpeechRecognition,
  startSpeechRecognition,
  stopSpeechRecognition,
  cancelSpeechRecognition,
  destroySpeechRecognition,
  isSpeechRecognitionAvailable,
  getSupportedLanguages,
  setupTTSListeners,
  initializeVoiceService,
};
