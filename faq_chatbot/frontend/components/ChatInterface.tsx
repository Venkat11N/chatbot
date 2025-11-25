import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useVoice } from '../hooks/useVoice';
import { sendMessageToBot, sendAudioToBot } from '../services/api';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
}

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  
  const { isRecording, startRecording, stopRecording, permissionGranted } = useVoice();

  // useEffect(() => {
  //   if (transcript) {
  //     setInputText(transcript);
  //   }
  // }, [transcript]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    const reply = await sendMessageToBot(userMessage.text);

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: reply,
      sender: 'bot',
    };

    setMessages(prev => [...prev, botMessage]);
    setIsLoading(false);
  };

  const handleVoicePress = async () => {
    if (isRecording) {
      const uri = await stopRecording();
      if (uri) {
        setIsLoading(true);

        const result = await sendAudioToBot(uri);
        
        const userMessage: Message = {
          id: Date.now().toString(),
          text: result.transcription || "🎤 Audio Message",
          sender: 'user',
        };
        setMessages(prev => [...prev, userMessage]);

        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: result.reply,
          sender: 'bot',
        };
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
      }
    } else {
      startRecording();
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[
            styles.messageBubble, 
            item.sender === 'user' ? styles.userBubble : styles.botBubble
          ]}>
            <Text style={styles.messageText}>{item.text}</Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />
      
      {isLoading && <ActivityIndicator size="small" color="#007AFF" style={{ margin: 10 }} />}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type or speak..."
          placeholderTextColor="#999"
        />
        <TouchableOpacity onPress={handleVoicePress} style={[styles.iconButton, isRecording && styles.recordingButton]}>
          <Text style={styles.iconText}>{isRecording ? "🛑" : "🎤"}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
      
      {!permissionGranted && (
        <Text style={styles.warningText}>Microphone permission needed for voice.</Text>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    padding: 15,
    paddingBottom: 20,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 20,
    marginBottom: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 2,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#E5E5EA',
    borderBottomLeftRadius: 2,
  },
  messageText: {
    fontSize: 16,
    color: '#000',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    color: '#000',
  },
  iconButton: {
    padding: 10,
  },
  recordingButton: {
    backgroundColor: '#ffdddd',
    borderRadius: 20,
  },
  iconText: {
    fontSize: 20,
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  warningText: {
    textAlign: 'center',
    color: 'red',
    fontSize: 12,
    marginBottom: 5,
  }
});
