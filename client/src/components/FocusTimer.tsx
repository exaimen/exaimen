import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, FastForward, Pause, Play, RotateCcw, Volume2, Building, Home, LandPlot } from "lucide-react";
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
  const [buildings, setBuildings] = useState<string[]>([]);
  const [volume, setVolume] = useState(50);
  const { toast } = useToast();

  // Set isRunning based on parent component control
  useEffect(() => {
    setIsRunning(isActive);
  }, [isActive]);

  // Random building types for the city
  const buildingTypes = [
    'home', 'office', 'skyscraper', 'tower', 'apartment', 'store', 'mall'
  ];
  
  // Add a building when session completes
  const addBuilding = () => {
    const newBuilding = buildingTypes[Math.floor(Math.random() * buildingTypes.length)];
    setBuildings(prev => [...prev, newBuilding]);
  };
  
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
        addBuilding(); // Add building to the city
        
        toast({
          title: "Focus session completed!",
          description: "You added a new building to your city! Time for a short break.",
        });
        
        // Start a break
        setIsBreak(true);
        setTimeRemaining(5 * 60); // 5 minute break
      } else {
        // Completed a break
        toast({
          title: "Break completed!",
          description: "Ready to build more in your city?",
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

  // Render buildings in the city
  const renderCity = () => {
    if (buildings.length === 0) {
      return (
        <div className="w-full h-40 flex items-center justify-center bg-gray-100 rounded-lg">
          <LandPlot className="h-16 w-16 text-gray-400" />
          <p className="ml-4 text-gray-500">Start focusing to build your city</p>
        </div>
      );
    }
    
    return (
      <div className="w-full min-h-[200px] bg-gradient-to-b from-sky-100 to-sky-50 rounded-lg p-4 relative">
        {/* Sky background */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200 to-blue-100 rounded-lg"></div>
        
        {/* Ground with buildings */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-gray-300 to-gray-400 rounded-b-lg flex items-end justify-center p-2 overflow-hidden">
          {buildings.map((type, index) => {
            // Different building styles
            const height = 20 + Math.random() * 60;
            const width = 20 + Math.random() * 30;
            
            return (
              <div 
                key={index} 
                className="relative mx-1"
                style={{ height: `${height}px`, width: `${width}px` }}
              >
                {type === 'home' && (
                  <div className="absolute bottom-0 w-full bg-red-400 rounded-t-lg">
                    <div className="absolute -top-4 left-0 right-0 h-4 bg-red-600 transform rotate-45 origin-bottom-left"></div>
                  </div>
                )}
                {type === 'office' && (
                  <div className="absolute bottom-0 w-full bg-blue-500 rounded-t-sm">
                    <div className="grid grid-cols-2 gap-1 p-1">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-blue-100 h-2 w-2"></div>
                      ))}
                    </div>
                  </div>
                )}
                {type === 'skyscraper' && (
                  <div className="absolute bottom-0 w-full bg-gray-600 rounded-t-sm">
                    <div className="absolute top-1/4 left-0 right-0 h-1/2 bg-gray-500"></div>
                  </div>
                )}
                {(type !== 'home' && type !== 'office' && type !== 'skyscraper') && (
                  <div className="absolute bottom-0 w-full bg-purple-500 rounded-t-lg"></div>
                )}
              </div>
            );
          })}
        </div>
        
        {/* Building count */}
        <div className="absolute top-2 right-2 bg-white/80 px-2 py-1 rounded text-xs font-medium">
          <Building className="inline-block h-3 w-3 mr-1" />
          {buildings.length} buildings
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-2xl">
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              {isBreak 
                ? <Home className="mr-2 h-5 w-5 text-emerald-500" /> 
                : <Building className="mr-2 h-5 w-5 text-indigo-500" />
              }
              {isBreak ? "Break Time" : "Build Your City"}
            </span>
            <span className="text-sm font-normal bg-indigo-100 px-2 py-1 rounded-full">
              Sessions: {completedSessions}
            </span>
          </CardTitle>
          <CardDescription>
            Focus to build more structures in your city. Each completed session adds a new building!
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex flex-col items-center">
              <div className="relative flex items-center justify-center w-48 h-48 mb-4">
                <div 
                  className="absolute inset-0 rounded-full shadow-inner"
                  style={{
                    background: `conic-gradient(
                      var(--primary-color) ${progress}%, 
                      var(--muted) ${progress}%
                    )`,
                    "--primary-color": isBreak ? "#10B981" : "#6366F1"
                  } as React.CSSProperties}
                />
                <div className="absolute inset-2 bg-white rounded-full flex flex-col items-center justify-center shadow-sm">
                  <div className="text-4xl font-bold">{formatTime(timeRemaining)}</div>
                  <div className="text-xs mt-1 text-gray-500">
                    {isRunning ? (isBreak ? "Taking a break" : "Building...") : "Ready to start"}
                  </div>
                </div>
              </div>
              
              {!isRunning && !isBreak && (
                <div className="w-full space-y-4 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Session Length: {timerDuration / 60} minutes</span>
                  </div>
                  <Slider
                    defaultValue={[timerDuration / 60]}
                    min={5}
                    max={180}
                    step={5}
                    onValueChange={handleDurationChange}
                  />
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium flex items-center">
                      <Volume2 className="mr-2 h-4 w-4" />
                      Volume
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
            
            <div className="flex flex-col">
              <h3 className="text-sm font-medium mb-2">Your City</h3>
              {renderCity()}
              
              <div className="mt-4 flex justify-center space-x-3">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={resetTimer}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  className={isRunning 
                    ? "bg-red-500 hover:bg-red-600" 
                    : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"}
                  onClick={toggleTimer}
                >
                  {isRunning 
                    ? <><Pause className="mr-2 h-4 w-4" /> Pause</> 
                    : <><Play className="mr-2 h-4 w-4" /> Start Building</>
                  }
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={skipTimer}
                >
                  <FastForward className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}