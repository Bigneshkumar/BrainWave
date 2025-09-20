import { useState, useRef, useEffect } from 'react';
import { Camera, CameraOff, Activity, Brain, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { faceDetectionService, FaceAnalysisResult, AnalysisMetrics } from '@/lib/faceDetection';

interface FaceAnalysisChatProps {
  onEmotionDetected: (emotion: string, confidence: number) => void;
}

export default function FaceAnalysisChat({ onEmotionDetected }: FaceAnalysisChatProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<FaceAnalysisResult | null>(null);
  const [metrics, setMetrics] = useState<AnalysisMetrics>({
    accuracy: 0,
    precision: 0,
    recall: 0,
    f1Score: 0,
  });
  const [error, setError] = useState<string>('');
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeFaceDetection();
    return () => {
      stopAnalysis();
    };
  }, []);

  const initializeFaceDetection = async () => {
    try {
      setError('');
      await faceDetectionService.initialize();
      setIsInitialized(true);
    } catch (err) {
      setError('Failed to initialize face detection. Please check your internet connection.');
      console.error('Face detection initialization error:', err);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsActive(true);
        startAnalysis();
      }
    } catch (err) {
      setError('Camera access denied. Please allow camera permissions.');
      console.error('Camera error:', err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    stopAnalysis();
  };

  const startAnalysis = () => {
    if (analysisIntervalRef.current) return;

    analysisIntervalRef.current = setInterval(async () => {
      if (videoRef.current && isInitialized) {
        try {
          const result = await faceDetectionService.detectFace(videoRef.current);
          if (result) {
            setCurrentAnalysis(result);
            
            // Update metrics
            const newMetrics = faceDetectionService.calculateMetrics();
            setMetrics(newMetrics);
            
            // Notify parent component of dominant emotion
            const dominantEmotion = faceDetectionService.getDominantEmotion(result.emotions);
            onEmotionDetected(dominantEmotion, result.confidence);
            
            // Draw landmarks on canvas
            drawLandmarks(result);
          }
        } catch (err) {
          console.error('Analysis error:', err);
        }
      }
    }, 100); // Analyze every 100ms
  };

  const stopAnalysis = () => {
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
  };

  const drawLandmarks = (analysis: FaceAnalysisResult) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d')!;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw bounding box
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(
      analysis.boundingBox.x,
      analysis.boundingBox.y,
      analysis.boundingBox.width,
      analysis.boundingBox.height
    );
    
    // Draw facial landmarks
    const regions = faceDetectionService.getFacialLandmarkRegions(analysis.landmarks);
    
    ctx.fillStyle = '#ff0000';
    Object.values(regions).forEach(points => {
      points.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 1, 0, 2 * Math.PI);
        ctx.fill();
      });
    });
    
    // Draw confidence score
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.fillText(
      `Confidence: ${(analysis.confidence * 100).toFixed(1)}%`,
      analysis.boundingBox.x,
      analysis.boundingBox.y - 10
    );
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
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <span>AI Face Analysis</span>
            {isActive && (
              <Badge variant="secondary" className="ml-auto">
                <Activity className="h-3 w-3 mr-1" />
                Live
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          )}
          
          <div className="relative">
            <video
              ref={videoRef}
              className="w-full max-w-md mx-auto rounded-lg bg-gray-100"
              style={{ transform: 'scaleX(-1)' }} // Mirror effect
              muted
            />
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
              style={{ transform: 'scaleX(-1)' }}
            />
          </div>
          
          <div className="flex justify-center">
            {!isActive ? (
              <Button
                onClick={startCamera}
                disabled={!isInitialized}
                className="flex items-center space-x-2"
              >
                <Camera className="h-4 w-4" />
                <span>Start Face Analysis</span>
              </Button>
            ) : (
              <Button
                onClick={stopCamera}
                variant="destructive"
                className="flex items-center space-x-2"
              >
                <CameraOff className="h-4 w-4" />
                <span>Stop Analysis</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {currentAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle>Real-time Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Facial Expressions</h4>
              <div className="space-y-2">
                {Object.entries(currentAnalysis.emotions).map(([emotion, value]) => (
                  <div key={emotion} className="flex items-center space-x-2">
                    <span className="w-20 text-sm capitalize">{emotion}</span>
                    <Progress value={value * 100} className="flex-1" />
                    <Badge 
                      variant="secondary" 
                      className={`${getEmotionColor(emotion)} text-white`}
                    >
                      {(value * 100).toFixed(1)}%
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Detection Metrics</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {(metrics.accuracy * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">Accuracy</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {(metrics.precision * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">Precision</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {(metrics.recall * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">Recall</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-600">
                    {(metrics.f1Score * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">F1 Score</div>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Face Detection Info</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>Confidence: {(currentAnalysis.confidence * 100).toFixed(1)}%</p>
                <p>Landmarks: 68 facial points detected</p>
                <p>Bounding Box: {Math.round(currentAnalysis.boundingBox.width)}×{Math.round(currentAnalysis.boundingBox.height)}</p>
                <p>Preprocessing: Lighting normalized, noise reduced</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}