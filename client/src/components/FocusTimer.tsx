import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, FastForward, Pause, Play, RotateCcw, Volume2, Building, Home, City } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FocusTimerProps {
  isActive: boolean;
}

export default function FocusTimer({ isActive }: FocusTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(25 * 60); // 25 minutes in seconds
  const [timerDuration, setTimerDuration] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [volume, setVolume] = useState(50);
  const { toast } = useToast();

  // Set isRunning based on parent component control
  useEffect(() => {
    setIsRunning(isActive);
  }, [isActive]);

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (isRunning && timeRemaining === 0) {
      // Timer completed
      const audio = new Audio('/notification.mp3');
      audio.volume = volume / 100;
      audio.play().catch(e => console.log('Audio play error:', e));
      
      if (!isBreak) {
        // Completed a focus session
        setCompletedSessions(prev => prev + 1);
        recordFocusSession();
        
        toast({
          title: "Focus session completed!",
          description: "Time for a short break.",
        });
        
        // Start a break
        setIsBreak(true);
        setTimeRemaining(5 * 60); // 5 minute break
      } else {
        // Completed a break
        toast({
          title: "Break completed!",
          description: "Ready for another focus session?",
        });
        
        // Back to focus mode
        setIsBreak(false);
        setTimeRemaining(timerDuration);
        setIsRunning(false);
      }
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timeRemaining, isBreak, volume, timerDuration, toast]);

  const toggleTimer = () => {
    setIsRunning(prev => !prev);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeRemaining(timerDuration);
    setIsBreak(false);
  };

  const skipTimer = () => {
    if (isBreak) {
      // Skip break
      setIsBreak(false);
      setTimeRemaining(timerDuration);
      setIsRunning(false);
    } else {
      // Skip to break
      setIsBreak(true);
      setTimeRemaining(5 * 60);
      setIsRunning(false);
    }
  };

  const handleDurationChange = (value: number[]) => {
    const minutes = value[0];
    setTimerDuration(minutes * 60);
    if (!isRunning && !isBreak) {
      setTimeRemaining(minutes * 60);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
  };

  const recordFocusSession = async () => {
    try {
      await apiRequest("POST", "/api/focus-sessions", {
        userId: 1, // Default user
        duration: timerDuration / 60, // Convert to minutes
        completedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Failed to record focus session:", error);
    }
  };

  // Format time as mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage
  const progress = isBreak 
    ? ((5 * 60 - timeRemaining) / (5 * 60)) * 100 
    : ((timerDuration - timeRemaining) / timerDuration) * 100;

  return (
    <div className="w-full max-w-md">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{isBreak ? "Break Time" : "Focus Timer"}</span>
            <span className="text-sm font-normal">
              Sessions: {completedSessions}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center mb-6">
            <div className="relative flex items-center justify-center w-48 h-48 mb-4">
              <div 
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(
                    var(--primary-color) ${progress}%, 
                    var(--muted) ${progress}%
                  )`,
                  "--primary-color": isBreak ? "#10B981" : "#4F46E5"
                } as React.CSSProperties}
              />
              <div className="absolute inset-2 bg-background rounded-full flex items-center justify-center">
                <div className="text-4xl font-bold">{formatTime(timeRemaining)}</div>
              </div>
            </div>
            
            {!isRunning && !isBreak && (
              <div className="w-full space-y-4 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Duration: {timerDuration / 60} minutes</span>
                </div>
                <Slider
                  defaultValue={[timerDuration / 60]}
                  min={5}
                  max={60}
                  step={5}
                  onValueChange={handleDurationChange}
                />
                
                <div className="flex items-center justify-between">
                  <span className="text-sm flex items-center">
                    <Volume2 className="mr-2 h-4 w-4" />
                    Notification Volume
                  </span>
                </div>
                <Slider
                  defaultValue={[volume]}
                  min={0}
                  max={100}
                  step={10}
                  onValueChange={handleVolumeChange}
                />
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-center space-x-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={resetTimer}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            variant={isRunning ? "outline" : "default"}
            onClick={toggleTimer}
          >
            {isRunning 
              ? <><Pause className="mr-2 h-4 w-4" /> Pause</> 
              : <><Play className="mr-2 h-4 w-4" /> Start</>
            }
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={skipTimer}
          >
            <FastForward className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}