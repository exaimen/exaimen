import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FocusTimer from "@/components/FocusTimer";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building, CircleX, RefreshCw, Play, Pause } from "lucide-react";
import { FocusSession } from "@shared/schema";
import Header from "@/components/Header";
import DesktopNavigation from "@/components/DesktopNavigation";
import MobileNavigation from "@/components/MobileNavigation";

export default function FocusMode() {
  const [isTimerActive, setIsTimerActive] = useState(false);
  const { toast } = useToast();
  
  // Get focus sessions history
  const { data: focusSessions, isLoading, error } = useQuery({
    queryKey: ["/api/focus-sessions"],
    queryFn: async () => {
      const response = await fetch("/api/focus-sessions?userId=1");
      if (!response.ok) {
        throw new Error("Failed to fetch focus sessions");
      }
      const data = await response.json();
      return data as FocusSession[];
    },
  });

  const handleToggleTimer = () => {
    setIsTimerActive(!isTimerActive);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="h-16 border-b flex items-center px-4">
          <h2 className="text-2xl font-bold">Odaklan</h2>
        </div>
        <main className="flex-1">
          <div className="container mx-auto p-4">
            <div className="flex flex-col items-center justify-center min-h-[500px]">
              <div className="animate-spin h-12 w-12 border-4 border-primary rounded-full border-t-transparent"></div>
              <p className="mt-4 text-muted-foreground">Loading your focus history...</p>
            </div>
          </div>
        </main>
        <MobileNavigation />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="h-16 border-b flex items-center px-4">
          <h2 className="text-2xl font-bold">Odaklan</h2>
        </div>
        <main className="flex-1">
          <div className="container mx-auto p-4">
            <div className="text-center p-8">
              <CircleX className="mx-auto h-12 w-12 text-destructive" />
              <h2 className="mt-4 text-2xl font-bold">Error loading focus sessions</h2>
              <p className="mt-2 text-muted-foreground">
                There was a problem loading your focus history. Please try again.
              </p>
              <Button 
                className="mt-4" 
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/focus-sessions"] })}
              >
                <RefreshCw className="mr-2 h-4 w-4" /> Try Again
              </Button>
            </div>
          </div>
        </main>
        <MobileNavigation />
      </div>
    );
  }
  
  // Calculate stats from focus sessions
  const totalSessions = focusSessions?.length || 0;
  const totalMinutes = focusSessions?.reduce((total, session) => total + (session.duration || 0), 0) || 0;
  
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-16 border-b flex items-center px-4">
        <h2 className="text-2xl font-bold">Odaklan</h2>
      </div>
      <main className="flex-1">
        <div className="container mx-auto p-4">
          <div className="container max-w-4xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6">
              <h1 className="text-3xl font-bold text-gradient mb-4 sm:mb-0">Build Your City</h1>
              <Button 
                onClick={handleToggleTimer}
                className={`w-full sm:w-auto ${isTimerActive ? "bg-red-500 hover:bg-red-600" : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"}`}
              >
                {isTimerActive ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" /> Pause Session
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" /> Start Building
                  </>
                )}
              </Button>
            </div>
            
            <div className="mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Building className="mr-2 h-5 w-5 text-indigo-500" />
                    Your City Stats
                  </CardTitle>
                  <CardDescription>
                    Track your productivity and watch your virtual city grow
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-indigo-50 p-4 rounded-lg text-center">
                      <h3 className="text-lg font-medium text-indigo-800">{totalSessions}</h3>
                      <p className="text-xs text-indigo-600">Buildings Built</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg text-center">
                      <h3 className="text-lg font-medium text-purple-800">{totalMinutes}</h3>
                      <p className="text-xs text-purple-600">Total Focus Minutes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex justify-center py-4">
              <FocusTimer isActive={isTimerActive} />
            </div>
          </div>
        </div>
      </main>
      <MobileNavigation />
    </div>
  );
}