import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, addDays, isSameDay, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from "date-fns";
import { tr } from 'date-fns/locale';
import { Progress } from "@/components/ui/progress";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  date: string; // ISO string format
}

// Istatistikleri sağlayan interface
interface TodoStats {
  completed: number;
  total: number;
  percentage: number;
}

export default function TodoList() {
  // Local storage'dan todo'ları yükleme
  const [todos, setTodos] = useState<Todo[]>(() => {
    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
      try {
        return JSON.parse(savedTodos);
      } catch (e) {
        console.error("Todo verilerini ayrıştırma hatası:", e);
        return [];
      }
    }
    return [];
  });
  
  const [newTodo, setNewTodo] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<"todo" | "stats">("todo");
  const [statsRange, setStatsRange] = useState<"day" | "week" | "month" | "year">("week");
  
  // Takvimde işaretlenecek günleri hesapla
  const markedDates = todos.reduce((dates, todo) => {
    const date = new Date(todo.date).toISOString().split('T')[0];
    if (!dates[date]) {
      dates[date] = { todos: 0, completed: 0 };
    }
    dates[date].todos++;
    if (todo.completed) {
      dates[date].completed++;
    }
    return dates;
  }, {} as Record<string, { todos: number; completed: number }>);

  // Todo'ları local storage'a kaydetme
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // Yeni todo ekleme
  const handleAddTodo = () => {
    if (newTodo.trim()) {
      setTodos([
        ...todos, 
        { 
          id: Date.now(), 
          text: newTodo.trim(), 
          completed: false,
          date: selectedDate.toISOString()
        }
      ]);
      setNewTodo("");
    }
  };

  // Enter tuşuna basıldığında yeni todo ekleme
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddTodo();
    }
  };

  // Todo'nun tamamlanma durumunu değiştirme
  const toggleTodo = (id: number) => {
    setTodos(
      todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  // Todo silme
  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  // Tamamlanan todo'ları silme
  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed || !isSameDay(new Date(todo.date), selectedDate)));
  };
  
  // Filtrelenmiş bugünkü todo'lar
  const filteredTodos = todos.filter(todo => 
    isSameDay(new Date(todo.date), selectedDate)
  );
  
  // Tamamlanan ve toplam todo sayıları
  const completedTodos = filteredTodos.filter(todo => todo.completed).length;
  const totalTodos = filteredTodos.length;
  
  // İstatistikleri hesaplama
  const calculateStats = (range: "day" | "week" | "month" | "year"): TodoStats => {
    let start: Date, end: Date;
    const today = new Date();
    
    switch (range) {
      case "day":
        start = startOfDay(today);
        end = endOfDay(today);
        break;
      case "week":
        start = startOfWeek(today, { locale: tr });
        end = endOfWeek(today, { locale: tr });
        break;
      case "month":
        start = startOfMonth(today);
        end = endOfMonth(today);
        break;
      case "year":
        start = startOfYear(today);
        end = endOfYear(today);
        break;
    }
    
    const periodTodos = todos.filter(todo => {
      const todoDate = new Date(todo.date);
      return isWithinInterval(todoDate, { start, end });
    });
    
    const completed = periodTodos.filter(todo => todo.completed).length;
    const total = periodTodos.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { completed, total, percentage };
  };

  // Günlük istatistikler
  const dayStats = calculateStats("day");
  const weekStats = calculateStats("week");
  const monthStats = calculateStats("month");
  const yearStats = calculateStats("year");
  
  // Seçilen aralığa göre istatistikleri gösterme
  const getStatsForRange = () => {
    switch (statsRange) {
      case "day": return dayStats;
      case "week": return weekStats;
      case "month": return monthStats;
      case "year": return yearStats;
    }
  };
  
  const selectedStats = getStatsForRange();

  return (
    <Card className="shadow-sm border h-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center">
            <i className="ri-list-check text-primary mr-2"></i>
            Yapılacaklar Listesi
          </CardTitle>
          <Tabs value={view} onValueChange={(v) => setView(v as "todo" | "stats")} className="w-auto">
            <TabsList className="grid w-[200px] grid-cols-2">
              <TabsTrigger value="todo">Görevler</TabsTrigger>
              <TabsTrigger value="stats">İstatistikler</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <CardDescription>
          Çalışma öncesi ve sonrası yapılacaklarınızı organize edin
        </CardDescription>
      </CardHeader>
      
      <TabsContent value="todo" className="m-0">
        <CardContent className="p-4 pt-2">
          <div className="mb-4">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="rounded-md border"
              locale={tr}
              components={{
                DayContent: ({ date }) => {
                  const dateStr = date.toISOString().split('T')[0];
                  const markedInfo = markedDates[dateStr];
                  const hasCompleted = markedInfo?.completed > 0;
                  const hasIncomplete = markedInfo?.todos > markedInfo?.completed;
                  
                  return (
                    <div className="relative w-full h-full flex items-center justify-center">
                      {date.getDate()}
                      <div className="absolute bottom-0 right-0 left-0 flex justify-center space-x-0.5 pb-0.5">
                        {hasIncomplete && <div className="w-1 h-1 rounded-full bg-orange-500"></div>}
                        {hasCompleted && <div className="w-1 h-1 rounded-full bg-green-500"></div>}
                      </div>
                    </div>
                  );
                }
              }}
            />
          </div>
          
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-sm">
              {format(selectedDate, "d MMMM yyyy, EEEE", { locale: tr })}
            </h3>
            <Badge variant={totalTodos === 0 ? "outline" : completedTodos === totalTodos ? "success" : "secondary"}>
              {completedTodos}/{totalTodos} Tamamlandı
            </Badge>
          </div>
          
          <div className="flex space-x-2 mb-4">
            <Input
              placeholder={`${format(selectedDate, "d MMM")} için görev ekle...`}
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1"
            />
            <Button onClick={handleAddTodo}>
              Ekle
            </Button>
          </div>
          
          <ScrollArea className="h-[230px] pr-4">
            {filteredTodos.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <i className="ri-check-double-line text-2xl mb-2 block"></i>
                <p>{format(selectedDate, "d MMMM", { locale: tr })} için görev eklenmemiş</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredTodos.map(todo => (
                  <div 
                    key={todo.id} 
                    className="flex items-center justify-between p-2 rounded border border-gray-100 bg-gray-50 group"
                  >
                    <div className="flex items-center space-x-2 flex-1">
                      <Checkbox 
                        id={`todo-${todo.id}`}
                        checked={todo.completed}
                        onCheckedChange={() => toggleTodo(todo.id)}
                      />
                      <Label 
                        htmlFor={`todo-${todo.id}`}
                        className={`cursor-pointer flex-1 ${todo.completed ? 'line-through text-gray-400' : ''}`}
                      >
                        {todo.text}
                      </Label>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => deleteTodo(todo.id)}
                    >
                      <i className="ri-delete-bin-line text-xs text-red-500"></i>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
        
        {filteredTodos.some(todo => todo.completed) && (
          <CardFooter className="pt-0 pb-4 px-4 justify-end">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs h-7"
              onClick={clearCompleted}
            >
              Tamamlananları Temizle
            </Button>
          </CardFooter>
        )}
      </TabsContent>
      
      <TabsContent value="stats" className="m-0">
        <CardContent className="p-4 pt-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">İstatistikler</h3>
            <Select value={statsRange} onValueChange={(v) => setStatsRange(v as any)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Aralık" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Günlük</SelectItem>
                <SelectItem value="week">Haftalık</SelectItem>
                <SelectItem value="month">Aylık</SelectItem>
                <SelectItem value="year">Yıllık</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">İlerleme</span>
                <span className="font-medium">{selectedStats.percentage}%</span>
              </div>
              <Progress value={selectedStats.percentage} className="h-2" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-md">
                <div className="text-3xl font-bold text-blue-600">{selectedStats.completed}</div>
                <div className="text-sm text-blue-700">Tamamlanan</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-md">
                <div className="text-3xl font-bold text-orange-600">{selectedStats.total - selectedStats.completed}</div>
                <div className="text-sm text-orange-700">Bekleyen</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="border p-4 rounded-md text-center">
                <div className="text-3xl font-bold text-gray-700">{selectedStats.total}</div>
                <div className="text-sm text-gray-500">Toplam</div>
              </div>
              <div className="border p-4 rounded-md text-center">
                <div className="text-3xl font-bold text-green-600">
                  {selectedStats.total > 0 
                    ? Math.round((selectedStats.completed / selectedStats.total) * 100) 
                    : 0}%
                </div>
                <div className="text-sm text-gray-500">Tamamlanma Oranı</div>
              </div>
            </div>
            
            <div className="p-4 border rounded-md bg-gray-50">
              <div className="text-sm font-medium mb-2">Dönem Özeti</div>
              <p className="text-sm text-gray-600">
                {statsRange === "day" && "Bugün"}
                {statsRange === "week" && "Bu hafta"}
                {statsRange === "month" && "Bu ay"}
                {statsRange === "year" && "Bu yıl"}
                {` toplam ${selectedStats.total} görev oluşturdunuz ve ${selectedStats.completed} tanesini tamamladınız.`}
                {selectedStats.total > 0 ? (
                  selectedStats.percentage > 75 
                    ? " Harika bir ilerleme kaydettiniz!" 
                    : selectedStats.percentage > 50 
                    ? " İyi gidiyorsunuz, devam edin!" 
                    : " Hedeflerinize ulaşmak için çalışmaya devam edin."
                ) : " Henüz görev eklemediniz."}
              </p>
            </div>
          </div>
        </CardContent>
      </TabsContent>
    </Card>
  );
}