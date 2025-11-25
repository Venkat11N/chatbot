import axios from 'axios';
import { Platform } from 'react-native';

const BASE_URL = 'https://48e9abf44f11.ngrok-free.app/api/chat'; 


export const sendMessageToBot = async (message: string): Promise<string> => {
  try {
    const response = await axios.post(BASE_URL, { message });
    return response.data.reply;
  } catch (error) {
    console.error("Error sending message:", error);
    return "Sorry, I couldn't reach the server.";
  }
};

export const sendAudioToBot = async (audioUri: string): Promise<{ reply: string; transcription?: string }> => {
  try {
    const formData = new FormData();
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/m4a', 
      name: 'audio.m4a',
    } as any);

    const response = await axios.post(BASE_URL, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { reply: response.data.reply, transcription: response.data.transcription };
  } catch (error) {
    console.error("Error sending audio:", error);
    return { reply: "Sorry, I couldn't process the audio." };
  }
};
