

import { GoogleGenerativeAI } from '@google/generative-ai';

// Get API key from environment variables or use fallback
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyDQy3SUPANapBmAS-BuBW45DZXs9lUdQEA';

if (!API_KEY) {
  console.warn('Gemini API key not found. Please set VITE_GEMINI_API_KEY in your environment variables.');
}

const genAI = new GoogleGenerativeAI(API_KEY);

export interface AIResponse {
  text: string;
  error?: string;
}

export interface GenerativePart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  private visionModel = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

  async generateResponse(prompt: string, emotion?: string): Promise<AIResponse> {
    try {
      if (!prompt.trim()) {
        return {
          text: "I'm here to listen. What would you like to talk about?",
          error: 'Empty prompt provided'
        };
      }

      // Add emotion context to the prompt if available
      const contextualPrompt = emotion 
        ? `As a mental wellness AI companion, I can see the user is feeling ${emotion}. Please respond empathetically to: ${prompt}`
        : `As a mental wellness AI companion, please respond helpfully to: ${prompt}`;

      const result = await this.model.generateContent(contextualPrompt);
      const response = await result.response;
      
      return {
        text: response.text()
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      
      // Fallback responses when API is not available
      const fallbackResponses = this.getFallbackResponse(prompt, emotion);
      return {
        text: fallbackResponses,
        error: 'Using offline mode - connect to internet for full AI capabilities'
      };
    }
  }

  async analyzeImage(imageFile: File, prompt: string): Promise<AIResponse> {
    try {
      if (!imageFile) {
        return {
          text: "Please provide an image to analyze.",
          error: 'No image file provided'
        };
      }

      if (!prompt.trim()) {
        return {
          text: "What would you like me to help you with regarding this image?",
          error: 'Empty prompt provided'
        };
      }

      const imageData = await this.fileToGenerativePart(imageFile);
      
      const result = await this.visionModel.generateContent([
        `As a mental wellness AI companion, analyze this image and respond to: ${prompt}`,
        imageData
      ]);
      
      const response = await result.response;
      return {
        text: response.text()
      };
    } catch (error) {
      console.error('Gemini Vision API error:', error);
      
      return {
        text: "I can see you've shared an image with me. While I can't analyze it right now due to connectivity issues, I'm here to listen and support you. Could you tell me what's in the image or how it relates to how you're feeling?",
        error: 'Image analysis unavailable - using offline mode'
      };
    }
  }

  private async fileToGenerativePart(file: File): Promise<GenerativePart> {
    const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        resolve(base64String.split(',')[1]);
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
    
    return {
      inlineData: {
        data: await base64EncodedDataPromise,
        mimeType: file.type,
      },
    };
  }

  private getFallbackResponse(prompt: string, emotion?: string): string {
    const emotionResponses = {
      happy: [
        "I can sense your positive energy! That's wonderful. What's bringing you joy today?",
        "Your happiness is contagious! I'd love to hear more about what's making you feel so good.",
        "It's great to see you in such good spirits! Tell me more about what's going well."
      ],
      sad: [
        "I can sense you might be feeling down. I'm here to listen. What's on your mind?",
        "It's okay to feel sad sometimes. Your emotions are valid. How can I support you?",
        "I'm here for you during this difficult time. Would you like to talk about what's troubling you?"
      ],
      angry: [
        "I can sense some frustration. Take a deep breath with me. What's causing these feelings?",
        "It sounds like something is really bothering you. I'm here to help you work through it.",
        "Your feelings are valid. Let's talk about what's making you feel this way."
      ],
      neutral: [
        "I'm here to listen and support you. What's on your mind today?",
        "How are you feeling right now? I'm here to help with whatever you need.",
        "What would you like to talk about? I'm here to provide support and guidance."
      ]
    };

    // Simple keyword-based responses for common topics
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('stress') || lowerPrompt.includes('anxious')) {
      return "I understand you're feeling stressed or anxious. Let's try some breathing exercises together. Breathe in for 4 counts, hold for 4, then breathe out for 4. How are you feeling right now?";
    }
    
    if (lowerPrompt.includes('sleep') || lowerPrompt.includes('tired')) {
      return "Sleep is so important for our mental health. Are you having trouble sleeping? I can suggest some relaxation techniques that might help you wind down.";
    }
    
    if (lowerPrompt.includes('work') || lowerPrompt.includes('job')) {
      return "Work-related stress is very common. It's important to find balance. What specific aspects of work are challenging you right now?";
    }

    // Use emotion-based responses if emotion is detected
    if (emotion && emotionResponses[emotion as keyof typeof emotionResponses]) {
      const responses = emotionResponses[emotion as keyof typeof emotionResponses];
      return responses[Math.floor(Math.random() * responses.length)];
    }

    // Default responses
    const defaultResponses = [
      "Thank you for sharing that with me. Can you tell me more about how you're feeling?",
      "I'm here to support you. What would help you feel better right now?",
      "That sounds important to you. How is this affecting your wellbeing?",
      "I appreciate you opening up to me. What's the most challenging part of this situation?"
    ];

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  }
}

export const geminiService = new GeminiService();