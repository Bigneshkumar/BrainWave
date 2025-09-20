import { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import EnhancedAICompanion from '@/components/EnhancedAICompanion';
import FocusMode from '@/components/FocusMode';
import MoodTracker from '@/components/MoodTracker';
import StudyAssistant from '@/components/StudyAssistant';
import LoginPage from '@/components/LoginPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, MessageCircle, Timer, BookOpen, Heart, BarChart3, Sparkles, Camera, Upload, Zap } from 'lucide-react';
import { authService, User, AuthState } from '@/lib/auth';

export default function Index() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true
  });
  const [error, setError] = useState<string>('');

  useEffect(() => {
    console.log('Index component mounted');
    try {
      // Check for stored authentication on app load
      const storedAuth = authService.getStoredAuth();
      setAuthState(storedAuth);
      console.log('Auth state loaded:', storedAuth);
    } catch (err) {
      console.error('Error loading auth state:', err);
      setError('Failed to load authentication state');
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false
      });
    }
  }, []);

  const handleLogin = (user: User) => {
    setAuthState({
      user,
      isAuthenticated: true,
      isLoading: false
    });
  };

  const handleLogout = () => {
    authService.logout();
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false
    });
    setActiveSection('dashboard');
  };

  // Show error page if there's an error
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Something went wrong</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-500"
            >
              Reload Page
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show loading state
  if (authState.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <div className="mb-4">
              <img 
                src="/logo.svg" 
                alt="Brain Wave AI" 
                className="h-10 w-auto mx-auto animate-pulse"
              />
            </div>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Loading Brain Wave AI</h2>
            <p className="text-gray-600">Please wait while we initialize your experience...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!authState.isAuthenticated) {
    console.log('Showing login page, auth state:', authState);
    return <LoginPage onLogin={handleLogin} />;
  }

  const features = [
    {
      id: 'companion',
      title: 'AI Companion with Face Analysis & File Upload',
      description: 'Advanced AI companion with real-time facial expression recognition, image analysis, and Gemini AI integration',
      icon: MessageCircle,
      color: 'from-blue-500 to-cyan-500',
      badge: 'ENHANCED',
    },
    {
      id: 'focus',
      title: 'Focus Mode',
      description: 'Use the Pomodoro technique to boost productivity and maintain focus',
      icon: Timer,
      color: 'from-orange-500 to-red-500',
    },
    {
      id: 'study',
      title: 'Study Assistant',
      description: 'Take notes, track study time, and access helpful study tips',
      icon: BookOpen,
      color: 'from-blue-500 to-indigo-500',
    },
    {
      id: 'mood',
      title: 'Mood Tracker',
      description: 'Track your daily mood and gain insights into your emotional patterns',
      icon: Heart,
      color: 'from-pink-500 to-rose-500',
    },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'companion':
        return <EnhancedAICompanion user={authState.user!} onLogout={handleLogout} />;
      case 'focus':
        return <FocusMode />;
      case 'study':
        return <StudyAssistant />;
      case 'mood':
        return <MoodTracker />;
      case 'progress':
        return (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5 text-green-600" />
                <span>Progress Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center py-12">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Progress Analytics Coming Soon
              </h3>
              <p className="text-gray-600">
                We're working on detailed analytics to help you track your wellness journey.
              </p>
            </CardContent>
          </Card>
        );
      default:
        return (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center space-x-3 mb-6">
                <img 
                  src="/logo.svg" 
                  alt="Brain Wave AI" 
                  className="h-12 w-auto"
                />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 bg-clip-text text-transparent">
                Welcome back, {authState.user?.name}!
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Your personal AI-powered mental wellness companion with advanced facial expression recognition, file analysis, and Gemini AI integration
              </p>
              <div className="flex items-center justify-center space-x-4 mt-4">
                <div className="flex items-center space-x-2">
                  <Camera className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-600">Face Analysis</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Upload className="h-5 w-5 text-cyan-500" />
                  <span className="text-sm font-medium text-cyan-500">File Upload</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-indigo-600" />
                  <span className="text-sm font-medium text-indigo-600">Gemini AI</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={feature.id}
                    className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 border-0 bg-gradient-to-br from-white to-gray-50 relative"
                    onClick={() => setActiveSection(feature.id)}
                  >
                    {feature.badge && (
                      <div className="absolute -top-2 -right-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                        {feature.badge}
                      </div>
                    )}
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className={`p-3 rounded-lg bg-gradient-to-r ${feature.color}`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 mb-2">
                            {feature.title}
                          </h3>
                          <p className="text-gray-600 text-sm leading-relaxed">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="max-w-4xl mx-auto">
              <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
                <CardContent className="p-8 text-center">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    Next-Generation AI-Powered Wellness Platform
                  </h2>
                  <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                    Experience cutting-edge mental wellness support with real-time facial expression analysis, 
                    intelligent file processing, advanced emotion recognition, and powerful Gemini AI integration 
                    for personalized responses based on your current emotional state.
                  </p>
                  <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>CNN-based face detection</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>Image & video analysis</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <span>Gemini AI integration</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>Secure user authentication</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span>Real-time emotion analysis</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span>File upload & processing</span>
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navigation activeSection={activeSection} onSectionChange={setActiveSection} onLogout={handleLogout} />
      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>
    </div>
  );
}