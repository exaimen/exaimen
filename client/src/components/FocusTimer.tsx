import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";

const DURATION_OPTIONS = [
  { label: "15 min", value: 15 },
  { label: "25 min", value: 25 },
  { label: "45 min", value: 45 },
  { label: "60 min", value: 60 }
];

const BREAK_OPTIONS = [
  { label: "5 min", value: 5 },
  { label: "10 min", value: 10 },
  { label: "15 min", value: 15 },
  { label: "20 min", value: 20 }
];

export default function FocusTimer() {
  const { currentUser } = useAppContext();
  const { toast } = useToast();
  
  const [duration, setDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [timerRunning, setTimerRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const [selectedFlashcardSets, setSelectedFlashcardSets] = useState<Array<{ id: number, name: string, count: number, selected: boolean }>>([
    { id: 1, name: "Mathematics Flashcards", count: 12, selected: true },
    { id: 2, name: "Physics Concepts", count: 8, selected: false },
    { id: 3, name: "Computer Science Basics", count: 15, selected: false },
  ]);
  
  const timerRef = useRef<number | null>(null);
  
  // Calculate progress (0-100%)
  const progress = isBreak
    ? ((breakDuration * 60 - timeLeft) / (breakDuration * 60)) * 100
    : ((duration * 60 - timeLeft) / (duration * 60)) * 100;
  
  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Handle timer
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            // Timer completed
            clearInterval(timerRef.current!);
            
            if (!isBreak) {
              // Focus session completed, switch to break
              toast({
                title: "Focus session completed!",
                description: `Take a ${breakDuration} minute break.`
              });
              setIsBreak(true);
              setTimeLeft(breakDuration * 60);
              setTimerRunning(true);
              
              // Record focus session
              if (currentUser) {
                completeFocusSessionMutation.mutate();
              }
              
              return 0;
            } else {
              // Break completed
              toast({
                title: "Break completed!",
                description: "Ready for another focus session?"
              });
              setIsBreak(false);
              setTimeLeft(duration * 60);
              setTimerRunning(false);
              return 0;
            }
          }
          return prevTime - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timerRunning, isBreak, breakDuration, duration]);
  
  // Reset timer when duration changes
  useEffect(() => {
    if (!timerRunning && !isBreak) {
      setTimeLeft(duration * 60);
    }
  }, [duration, timerRunning, isBreak]);
  
  // Handle play/pause button
  const toggleTimer = () => {
    setTimerRunning(!timerRunning);
  };
  
  // Handle reset button
  const resetTimer = () => {
    setTimerRunning(false);
    setIsBreak(false);
    setTimeLeft(duration * 60);
  };
  
  // Handle skip button
  const skipTimer = () => {
    setTimerRunning(false);
    
    if (isBreak) {
      setIsBreak(false);
      setTimeLeft(duration * 60);
    } else {
      setIsBreak(true);
      setTimeLeft(breakDuration * 60);
    }
  };
  
  // Handle duration selection
  const handleDurationSelect = (value: number) => {
    if (!timerRunning) {
      setDuration(value);
    }
  };
  
  // Handle break duration selection
  const handleBreakSelect = (value: number) => {
    if (!timerRunning) {
      setBreakDuration(value);
    }
  };
  
  // Toggle flashcard set selection
  const toggleFlashcardSet = (id: number) => {
    setSelectedFlashcardSets(
      selectedFlashcardSets.map(set => 
        set.id === id ? { ...set, selected: !set.selected } : set
      )
    );
  };
  
  // Record focus session
  const completeFocusSessionMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) return;
      
      const selectedSets = selectedFlashcardSets
        .filter(set => set.selected)
        .map(set => set.id);
      
      const data = {
        userId: currentUser.id,
        duration,
        completedAt: new Date().toISOString(),
        flashcardIds: selectedSets
      };
      
      return apiRequest("POST", "/api/focus-sessions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/focus-sessions"] });
    },
    onError: (error) => {
      console.error("Failed to record focus session:", error);
    }
  });
  
  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
        <div className="p-6">
          <div className="flex flex-col items-center">
            {/* Timer Display */}
            <div className="relative circle-progress-bar mb-4">
              <svg className="w-[120px] h-[120px] -rotate-90">
                <circle cx="60" cy="60" r="54" fill="transparent" stroke="#E5E7EB" strokeWidth="12"></circle>
                <circle 
                  cx="60" 
                  cy="60" 
                  r="54" 
                  fill="transparent" 
                  stroke={isBreak ? "#F97316" : "#10B981"} 
                  strokeWidth="12" 
                  strokeDasharray="339.29" 
                  strokeDashoffset={339.29 - (339.29 * progress / 100)}
                ></circle>
              </svg>
              <div className="progress-value">{formatTime(timeLeft)}</div>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center space-x-4 mb-6">
              <Button 
                variant="secondary" 
                size="icon" 
                className="rounded-full" 
                onClick={resetTimer}
              >
                <i className="ri-skip-back-line text-xl"></i>
              </Button>
              <Button 
                size="icon" 
                className="p-4 rounded-full h-12 w-12 bg-secondary hover:bg-secondary-600 text-white"
                onClick={toggleTimer}
              >
                <i className={`${timerRunning ? 'ri-pause-fill' : 'ri-play-fill'} text-2xl`}></i>
              </Button>
              <Button 
                variant="secondary" 
                size="icon" 
                className="rounded-full" 
                onClick={skipTimer}
              >
                <i className="ri-skip-forward-line text-xl"></i>
              </Button>
            </div>

            {/* Timer Settings */}
            <div className="w-full max-w-md">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Timer Settings</h3>
              <div className="space-y-4">
                <div>
                  <Label className="mb-1">Focus Duration</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {DURATION_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        className={`px-3 py-2 rounded-md text-sm font-medium ${
                          duration === option.value
                            ? "bg-secondary text-white"
                            : "bg-gray-100 border border-gray-300 text-gray-700"
                        }`}
                        onClick={() => handleDurationSelect(option.value)}
                        disabled={timerRunning}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="mb-1">Break Duration</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {BREAK_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        className={`px-3 py-2 rounded-md text-sm font-medium ${
                          breakDuration === option.value
                            ? "bg-secondary text-white"
                            : "bg-gray-100 border border-gray-300 text-gray-700"
                        }`}
                        onClick={() => handleBreakSelect(option.value)}
                        disabled={timerRunning}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Study Material Selection */}
            <div className="w-full max-w-md mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Study Material</h3>
              <div className="space-y-3">
                {selectedFlashcardSets.map((set) => (
                  <div 
                    key={set.id}
                    className={`flex items-center p-3 border border-gray-200 rounded-md ${
                      set.selected ? 'bg-gray-50' : ''
                    }`}
                  >
                    <Checkbox 
                      id={`set-${set.id}`} 
                      checked={set.selected}
                      onCheckedChange={() => toggleFlashcardSet(set.id)}
                    />
                    <Label htmlFor={`set-${set.id}`} className="ml-3 text-sm text-gray-700">
                      {set.name} ({set.count} cards)
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
