import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import type { MoodEntry } from "@shared/schema";

// Mood options
const moodOptions = [
  { mood: "great", emoji: "😄", label: "Harika", color: "#10B981" },
  { mood: "good", emoji: "🙂", label: "İyi", color: "#3B82F6" },
  { mood: "okay", emoji: "😐", label: "Normal", color: "#F59E0B" },
  { mood: "bad", emoji: "😟", label: "Kötü", color: "#F97316" },
  { mood: "terrible", emoji: "😭", label: "Berbat", color: "#EF4444" }
];

export default function MoodTracker() {
  const { toast } = useToast();
  const { currentUser } = useAppContext();
  const userId = currentUser?.id || 1;
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [studyDuration, setStudyDuration] = useState<number | null>(null);
  const [moodInCalendar, setMoodInCalendar] = useState<Record<string, string>>({});
  
  // Get mood entries for the current month
  const { data: moodEntries } = useQuery({
    queryKey: ["/api/mood-entries", userId, format(selectedDate, "yyyy-MM")],
    queryFn: async () => {
      const startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
      const endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
      
      const res = await apiRequest(
        "GET", 
        `/api/mood-entries?userId=${userId}&startDate=${format(startDate, "yyyy-MM-dd")}&endDate=${format(endDate, "yyyy-MM-dd")}`
      );
      
      if (!res.ok) {
        throw new Error("Failed to fetch mood entries");
      }
      
      return res.json() as Promise<MoodEntry[]>;
    }
  });
  
  // Create a new mood entry
  const createMoodMutation = useMutation({
    mutationFn: async () => {
      if (!selectedMood) throw new Error("Lütfen bir duygu seçin");
      
      const moodOption = moodOptions.find(option => option.mood === selectedMood);
      if (!moodOption) throw new Error("Geçersiz duygu seçimi");
      
      const data = {
        userId,
        date: format(selectedDate, "yyyy-MM-dd"),
        mood: selectedMood,
        emoji: moodOption.emoji,
        notes: notes.trim(),
        studyDuration: studyDuration || undefined
      };
      
      const res = await apiRequest("POST", "/api/mood-entries", data);
      
      if (!res.ok) {
        // Check if it's a duplicate entry
        if (res.status === 400) {
          const errorData = await res.json();
          if (errorData.message?.includes("already exists")) {
            // Switch to update instead
            const existingEntry = moodEntries?.find(
              entry => format(new Date(entry.date), "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
            );
            
            if (existingEntry) {
              const updateRes = await apiRequest("PATCH", `/api/mood-entries/${existingEntry.id}`, {
                userId,
                mood: selectedMood,
                emoji: moodOption.emoji,
                notes: notes.trim(),
                studyDuration: studyDuration || undefined
              });
              
              if (!updateRes.ok) {
                throw new Error("Güncelleme başarısız");
              }
              
              return updateRes.json();
            }
          }
        }
        throw new Error("Duygu kaydı oluşturulamadı");
      }
      
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Başarılı",
        description: "Duygu durumunuz kaydedildi!",
      });
      setIsCreateOpen(false);
      setSelectedMood(null);
      setNotes("");
      setStudyDuration(null);
      
      // Refresh mood entries
      queryClient.invalidateQueries({ 
        queryKey: ["/api/mood-entries", userId, format(selectedDate, "yyyy-MM")] 
      });
    },
    onError: (error) => {
      toast({
        title: "Hata",
        description: `${error}`,
        variant: "destructive",
      });
    }
  });
  
  // Process mood entries for the calendar
  useEffect(() => {
    if (moodEntries && moodEntries.length > 0) {
      const moodMap: Record<string, string> = {};
      
      moodEntries.forEach(entry => {
        const dateStr = format(new Date(entry.date), "yyyy-MM-dd");
        moodMap[dateStr] = entry.emoji;
      });
      
      setMoodInCalendar(moodMap);
    }
  }, [moodEntries]);
  
  // Handle the create mood button
  const handleCreateMood = () => {
    if (!selectedMood) {
      toast({
        title: "Eksik Bilgi",
        description: "Lütfen bir duygu seçin",
        variant: "destructive",
      });
      return;
    }
    
    createMoodMutation.mutate();
  };
  
  // Handle date selection in calendar
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    
    // Check if there's an entry for this date and pre-fill the form
    if (moodEntries && moodEntries.length > 0) {
      const existingEntry = moodEntries.find(
        entry => format(new Date(entry.date), "yyyy-MM-dd") === format(date, "yyyy-MM-dd")
      );
      
      if (existingEntry) {
        setSelectedMood(existingEntry.mood);
        setNotes(existingEntry.notes || "");
        setStudyDuration(existingEntry.studyDuration || null);
      } else {
        // Reset form for new entry
        setSelectedMood(null);
        setNotes("");
        setStudyDuration(null);
      }
    }
    
    setIsCreateOpen(true);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Motivasyon Takibi</h2>
          <p className="text-gray-500">Duygu durumunuzu ve çalışma motivasyonunuzu takip edin</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          Bugün Nasılsın?
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Duygu Takvimi</CardTitle>
            <CardDescription>
              Günlük duygu durumunuzu takvim üzerinde görebilirsiniz
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && handleDateSelect(date)}
              locale={tr}
              // Custom render for days with mood entries
              components={{
                Day: ({ day }) => {
                  const dateStr = format(day.date, "yyyy-MM-dd");
                  const emoji = moodInCalendar[dateStr];
                  
                  return (
                    <div className="relative w-full h-full">
                      <time
                        dateTime={format(day.date, "yyyy-MM-dd")}
                        className={`absolute top-0 left-0 w-full h-full flex items-center justify-center ${
                          day.isSelected ? "bg-primary text-primary-foreground rounded-md" : ""
                        } ${day.isToday ? "border border-primary rounded-md" : ""}`}
                      >
                        {day.day}
                      </time>
                      {emoji && (
                        <div className="absolute bottom-0 right-0 text-xs">
                          {emoji}
                        </div>
                      )}
                    </div>
                  );
                }
              }}
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Duygu İstatistikleri</CardTitle>
            <CardDescription>
              Bu ayki motivasyon istatistikleriniz
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {moodEntries && (
                <div className="grid grid-cols-5 gap-2">
                  {moodOptions.map(option => {
                    const count = moodEntries.filter(entry => entry.mood === option.mood).length;
                    const percentage = moodEntries.length > 0 
                      ? Math.round((count / moodEntries.length) * 100) 
                      : 0;
                    
                    return (
                      <div 
                        key={option.mood} 
                        className="flex flex-col items-center p-2 rounded-md"
                        style={{ backgroundColor: `${option.color}20` }}
                      >
                        <div className="text-2xl mb-1">{option.emoji}</div>
                        <div className="text-sm font-medium">{option.label}</div>
                        <div className="text-xs text-gray-500">{percentage}%</div>
                      </div>
                    );
                  })}
                </div>
              )}
              
              <div className="mt-4">
                <h3 className="text-sm font-medium mb-2">Çalışma Süresi</h3>
                <div className="bg-gray-100 rounded-full h-2.5 mb-4">
                  <div 
                    className="bg-primary h-2.5 rounded-full"
                    style={{ 
                      width: moodEntries && moodEntries.some(e => e.studyDuration) 
                        ? `${Math.min(100, (moodEntries.reduce((sum, entry) => sum + (entry.studyDuration || 0), 0) / (30 * 120)) * 100)}%`
                        : "0%"
                    }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 text-center">
                  {moodEntries 
                    ? `Bu ay toplam ${Math.round(moodEntries.reduce((sum, entry) => sum + (entry.studyDuration || 0), 0) / 60)} saat çalıştınız`
                    : "Henüz çalışma verisi yok"}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Mood creation dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Bugün Nasılsın?</DialogTitle>
            <DialogDescription>
              {format(selectedDate, "d MMMM yyyy", { locale: tr })} tarihindeki duygu durumunuzu ve çalışma motivasyonunuzu kaydedin.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div>
              <h3 className="text-sm font-medium mb-3">Duygu Durumu</h3>
              <div className="grid grid-cols-5 gap-2">
                {moodOptions.map(option => (
                  <button
                    key={option.mood}
                    type="button"
                    className={`p-3 rounded-lg transition-all flex flex-col items-center justify-center ${
                      selectedMood === option.mood 
                        ? "ring-2 ring-primary ring-offset-2 bg-primary/10" 
                        : "hover:bg-gray-100"
                    }`}
                    onClick={() => setSelectedMood(option.mood)}
                  >
                    <span className="text-2xl mb-1">{option.emoji}</span>
                    <span className="text-xs font-medium">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium mb-2">Çalışma Süresi (dakika)</h3>
              <div className="grid grid-cols-4 gap-2">
                {[0, 30, 60, 90, 120, 180, 240, 300].map(duration => (
                  <button
                    key={duration}
                    type="button"
                    className={`p-2 rounded-lg border text-sm ${
                      studyDuration === duration 
                        ? "bg-primary text-white border-primary" 
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                    onClick={() => setStudyDuration(duration)}
                  >
                    {duration === 0 ? "Yok" : `${duration} dk`}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium mb-2">Notlar</h3>
              <Textarea
                placeholder="Bugün neler yaptın? Nasıl hissettin?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCreateOpen(false)}
            >
              İptal
            </Button>
            <Button 
              onClick={handleCreateMood}
              disabled={createMoodMutation.isPending}
            >
              {createMoodMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}