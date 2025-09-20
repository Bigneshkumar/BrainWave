import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Camera, Upload, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import FaceAnalysisChat from './FaceAnalysisChat';
import FileUpload from './FileUpload';
import { geminiService } from '@/lib/geminiApi';
import { authService, User as UserType } from '@/lib/auth';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  emotion?: string;
  confidence?: number;
  attachments?: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
  }>;
  isOffline?: boolean;
}

interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  type: 'image' | 'video' | 'other';
}

interface EnhancedAICompanionProps {
  user: UserType;
  onLogout: () => void;
}

export default function EnhancedAICompanion({ user, onLogout }: EnhancedAICompanionProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hello ${user.name}! I'm your AI wellness companion with advanced emotion recognition and file analysis capabilities. I can analyze your facial expressions, images, and videos to better understand how you're feeling and provide personalized support. How are you feeling today?`,
      sender: 'ai',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showFaceAnalysis, setShowFaceAnalysis] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<string>('');
  const [emotionConfidence, setEmotionConfidence] = useState<number>(0);
  const [pendingFiles, setPendingFiles] = useState<UploadedFile[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleEmotionDetected = (emotion: string, confidence: number) => {
    setCurrentEmotion(emotion);
    setEmotionConfidence(confidence);
  };

  const handleFilesUploaded = (files: UploadedFile[]) => {
    setPendingFiles(files);
  };

  const sendMessage = async () => {
    if (!inputText.trim() && pendingFiles.length === 0) return;

    const attachments = pendingFiles.map(file => ({
      id: file.id,
      name: file.file.name,
      type: file.type,
      url: file.preview || ''
    }));

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText || (pendingFiles.length > 0 ? `Shared ${pendingFiles.length} file(s)` : ''),
      sender: 'user',
      timestamp: new Date(),
      emotion: currentEmotion,
      confidence: emotionConfidence,
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      let aiResponse = '';

      // Handle image analysis if there are image files
      const imageFiles = pendingFiles.filter(f => f.type === 'image');
      if (imageFiles.length > 0) {
        const imageAnalysis = await geminiService.analyzeImage(
          imageFiles[0].file,
          inputText || "What do you see in this image? How might this relate to my mental wellness?"
        );
        aiResponse = imageAnalysis.text;
      } else {
        // Regular text response
        const response = await geminiService.generateResponse(inputText, currentEmotion);
        aiResponse = response.text;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: 'ai',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting to my AI services right now, but I'm still here to listen and support you. Could you tell me more about what's on your mind?",
        sender: 'ai',
        timestamp: new Date(),
        isOffline: true,
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setPendingFiles([]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getEmotionColor = (emotion: string): string => {
    const colors: Record<string, string> = {
      happy: 'bg-yellow-500',
      sad: 'bg-blue-500',
      angry: 'bg-red-500',
      fearful: 'bg-purple-500',
      disgusted: 'bg-green-500',
      surprised: 'bg-orange-500',
      neutral: 'bg-gray-500',
    };
    return colors[emotion] || 'bg-gray-500';
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card className="h-[600px] flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bot className="h-5 w-5 text-purple-600" />
                <span>AI Wellness Companion</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Welcome, {user.name}</span>
                {currentEmotion && emotionConfidence > 0.3 && (
                  <Badge 
                    variant="secondary" 
                    className={`${getEmotionColor(currentEmotion)} text-white`}
                  >
                    {currentEmotion} ({(emotionConfidence * 100).toFixed(0)}%)
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowFaceAnalysis(!showFaceAnalysis)}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  {showFaceAnalysis ? 'Hide' : 'Show'} Face Analysis
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onLogout}
                  className="text-gray-500 hover:text-red-600"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col p-0">
            <ScrollArea ref={scrollAreaRef} className="flex-1 px-6">
              <div className="space-y-4 pb-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`flex items-start space-x-2 max-w-[80%] ${
                        message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          message.sender === 'user'
                            ? 'bg-blue-500 text-white'
                            : 'bg-purple-500 text-white'
                        }`}
                      >
                        {message.sender === 'user' ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <Bot className="h-4 w-4" />
                        )}
                      </div>
                      <div className="space-y-2">
                        <div
                          className={`rounded-lg px-4 py-2 ${
                            message.sender === 'user'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.text}</p>
                          {message.isOffline && (
                            <Badge variant="outline" className="mt-2 text-xs">
                              Offline Mode
                            </Badge>
                          )}
                        </div>
                        
                        {/* File Attachments */}
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="space-y-2">
                            {message.attachments.map((attachment) => (
                              <div key={attachment.id} className="flex items-center space-x-2">
                                {attachment.type === 'image' && attachment.url && (
                                  <img
                                    src={attachment.url}
                                    alt={attachment.name}
                                    className="max-w-48 max-h-32 object-cover rounded"
                                  />
                                )}
                                {attachment.type === 'video' && attachment.url && (
                                  <video
                                    src={attachment.url}
                                    controls
                                    className="max-w-48 max-h-32 rounded"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <p className="text-xs text-gray-500">
                            {message.timestamp.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          {message.emotion && message.confidence && message.confidence > 0.3 && (
                            <Badge 
                              variant="outline" 
                              className="text-xs"
                            >
                              Detected: {message.emotion}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-start space-x-2">
                      <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div className="bg-gray-100 rounded-lg px-4 py-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="p-4 border-t space-y-3">
              {/* Pending Files Preview */}
              {pendingFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {pendingFiles.map((file) => (
                    <div key={file.id} className="flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full">
                      <span className="text-xs text-blue-700">{file.file.name}</span>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="flex space-x-2">
                <Dialog open={showUpload} onOpenChange={setShowUpload}>
                  <DialogTrigger asChild>
                    <Button size="icon" variant="outline">
                      <Upload className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Upload Files</DialogTitle>
                    </DialogHeader>
                    <FileUpload onFilesUploaded={handleFilesUploaded} />
                  </DialogContent>
                </Dialog>
                
                <Input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Share what's on your mind or upload files..."
                  className="flex-1"
                />
                <Button 
                  onClick={sendMessage} 
                  size="icon" 
                  disabled={(!inputText.trim() && pendingFiles.length === 0) || isTyping}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {showFaceAnalysis && (
        <div className="lg:col-span-1">
          <FaceAnalysisChat onEmotionDetected={handleEmotionDetected} />
        </div>
      )}
    </div>
  );
}