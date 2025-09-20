import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { storage } from '@/lib/storage';

export default function FocusMode() {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const focusTime = 25 * 60; // 25 minutes
  const breakTime = 5 * 60; // 5 minutes

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Session completed
      const session = {
        id: Date.now().toString(),
        duration: isBreak ? breakTime : focusTime,
        completed: true,
        date: new Date().toISOString(),
        type: isBreak ? 'break' : 'focus' as const,
      };
      storage.saveFocusSession(session);

      if (!isBreak) {
        setSessions(prev => prev + 1);
        setIsBreak(true);
        setTimeLeft(breakTime);
      } else {
        setIsBreak(false);
        setTimeLeft(focusTime);
      }
      setIsActive(false);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft, isBreak]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(isBreak ? breakTime : focusTime);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = isBreak 
    ? ((breakTime - timeLeft) / breakTime) * 100
    : ((focusTime - timeLeft) / focusTime) * 100;

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center space-x-2">
            <Timer className="h-5 w-5 text-orange-600" />
            <span>{isBreak ? 'Break Time' : 'Focus Session'}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          <div className="relative">
            <div className="text-6xl font-mono font-bold text-gray-800 mb-4">
              {formatTime(timeLeft)}
            </div>
            <Progress 
              value={progress} 
              className="w-full h-2"
            />
          </div>

          <div className="flex justify-center space-x-4">
            <Button
              onClick={toggleTimer}
              size="lg"
              className={`${
                isActive 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : isBreak 
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="h-5 w-5 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 mr-2" />
                  Start
                </>
              )}
            </Button>
            <Button onClick={resetTimer} variant="outline" size="lg">
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset
            </Button>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-2">Today's Progress</div>
            <div className="text-2xl font-bold text-gray-800">{sessions}</div>
            <div className="text-sm text-gray-600">Focus Sessions Completed</div>
          </div>

          <div className="text-sm text-gray-500 space-y-1">
            <p>🍅 Pomodoro Technique</p>
            <p>25 min focus • 5 min break</p>
            <p>Stay focused and take regular breaks!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}