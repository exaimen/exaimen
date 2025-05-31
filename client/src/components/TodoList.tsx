import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  format, 
  isSameDay, 
  addDays, 
  subDays, 
  parseISO,
  isToday,
  isTomorrow,
  isYesterday
} from "date-fns";
import { tr } from 'date-fns/locale';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  date: string; // ISO string format
}

export default function TodoList() {
  const [, navigate] = useLocation();

  return (
    <div className="container mx-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate("/dashboard")}
            className="mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kartlara Dön
          </Button>
          <h1 className="text-3xl font-bold">To-Do List</h1>
        </div>
        <TodoListComponent />
      </div>
    </div>
  );
}

function TodoListComponent() {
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
  // Başlangıçta bugünün tarihini seç
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  // Todo'ları local storage'a kaydetme
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // Sonraki güne git
  const goToNextDay = () => {
    setSelectedDate(current => addDays(current, 1));
  };

  // Önceki güne git
  const goToPreviousDay = () => {
    setSelectedDate(current => subDays(current, 1));
  };

  // Bugüne git
  const goToToday = () => {
    setSelectedDate(new Date());
  };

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

  // Todo silme - bu fonksiyonu siliyoruz, bunun yerine tamamlananları gizleme yapacağız
  const hideCompletedTodos = () => {
    // Bu sadece görüntüde gösterip göstermeme için bir state olacak
    setShowCompleted(false);
  };
  
  // Tamamlananları göster/gizle
  const [showCompleted, setShowCompleted] = useState(true);
  
  // Seçilen güne ait todoları filtreleme
  const filteredTodos = todos.filter(todo => 
    isSameDay(parseISO(todo.date), selectedDate)
  );
  
  // Tamamlanan ve toplam todo sayıları
  const completedTodos = filteredTodos.filter(todo => todo.completed).length;
  const totalTodos = filteredTodos.length;
    
  // İstatistik hesaplama
  const completionPercentage = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  // Tarih gösterimi için yardımcı fonksiyon  
  const getDateDisplayText = (date: Date) => {
    if (isToday(date)) {
      return "Bugün";
    } else if (isYesterday(date)) {
      return "Dün";
    } else if (isTomorrow(date)) {
      return "Yarın";
    }
    return format(date, "d MMMM yyyy", { locale: tr });
  };

  // Takvim açıldığında göstermek için tarih listesi
  const getDateList = () => {
    // Geçmiş 15 günü ve gelecek 15 günü göster
    const dateList = [];
    
    for (let i = -15; i <= 15; i++) {
      const date = addDays(new Date(), i);
      
      // Bu tarihte görev var mı?
      const hasTodos = todos.some(todo => isSameDay(parseISO(todo.date), date));
      
      dateList.push({
        date,
        hasTodos,
        isSelected: isSameDay(date, selectedDate)
      });
    }
    
    return dateList;
  };
  
  return (
    <Card className="shadow-sm border h-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center">
            <i className="ri-list-check text-primary mr-2"></i>
            Yapılacaklar Listesi
          </CardTitle>
        </div>
        
        {/* Tarih Navigasyonu */}
        <div className="flex items-center justify-between mt-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={goToPreviousDay}
            className="h-8 w-8"
          >
            <i className="ri-arrow-left-s-line text-gray-500"></i>
          </Button>
          
          <div className="flex items-center space-x-1">
            <Button 
              variant={isToday(selectedDate) ? "secondary" : "ghost"}
              size="sm"
              className="text-xs px-2 h-7"
              onClick={goToToday}
            >
              Bugün
            </Button>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="px-3 font-medium"
                    size="sm"
                    onClick={() => setDatePickerVisible(!datePickerVisible)}
                  >
                    <span className="flex items-center">
                      <i className="ri-calendar-line mr-2 text-blue-500"></i>
                      {getDateDisplayText(selectedDate)}
                    </span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">Görüntülemek istediğiniz tarihi seçin</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={goToNextDay}
            className="h-8 w-8"
          >
            <i className="ri-arrow-right-s-line text-gray-500"></i>
          </Button>
        </div>
        
        <CardDescription>
          {isToday(selectedDate) ? (
            "Bugünün görevlerini planlayın ve takip edin"
          ) : (
            `${format(selectedDate, "d MMMM", { locale: tr })} tarihine ait görevler`
          )}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-4 pt-2">
        {/* Tarih Seçici */}
        {datePickerVisible && (
          <div className="bg-gray-50 p-3 rounded-md mb-4 border">
            <h4 className="text-sm font-medium mb-2">Takvim:</h4>
            <ScrollArea className="h-[120px]">
              <div className="space-y-1">
                {getDateList().map((item, index) => (
                  <Button 
                    key={index}
                    variant={item.isSelected ? "secondary" : "ghost"}
                    size="sm"
                    className="w-full justify-start text-left h-7"
                    onClick={() => {
                      setSelectedDate(item.date);
                      setDatePickerVisible(false);
                    }}
                  >
                    <div className="flex items-center w-full">
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        item.hasTodos ? "bg-blue-500" : "bg-gray-300"
                      }`} />
                      <span>
                        {format(item.date, "EEEE, d MMMM", { locale: tr })}
                      </span>
                      {item.hasTodos && (
                        <Badge variant="outline" className="ml-auto">
                          Görev var
                        </Badge>
                      )}
                    </div>
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/30 text-black dark:text-white">
              {completedTodos}/{totalTodos} Tamamlandı
            </Badge>
            {completionPercentage > 0 && (
              <Badge variant={completionPercentage === 100 ? "success" : "secondary"} className="bg-opacity-90 text-black dark:text-white">
                %{completionPercentage}
              </Badge>
            )}
          </div>
          
          {completedTodos > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs"
              onClick={() => setShowCompleted(!showCompleted)}
            >
              <i className={`mr-1 ${showCompleted ? 'ri-eye-off-line' : 'ri-eye-line'}`}></i>
              {showCompleted ? "Tamamlananları Gizle" : "Tamamlananları Göster"}
            </Button>
          )}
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
        
        <ScrollArea className={`${datePickerVisible ? 'h-[180px]' : 'h-[280px]'} pr-4`}>
          {filteredTodos.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <i className="ri-check-double-line text-2xl mb-2 block"></i>
              <p>{format(selectedDate, "d MMMM", { locale: tr })} için görev eklenmemiş</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Önce tamamlanmamış görevleri göster */}
              {filteredTodos
                .filter(todo => !todo.completed)
                .map(todo => (
                  <div 
                    key={todo.id} 
                    className="flex items-center justify-between p-2 rounded border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 group"
                  >
                    <div className="flex items-center space-x-2 flex-1">
                      <Checkbox 
                        id={`todo-${todo.id}`}
                        checked={todo.completed}
                        onCheckedChange={() => toggleTodo(todo.id)}
                      />
                      <Label 
                        htmlFor={`todo-${todo.id}`}
                        className="cursor-pointer flex-1 text-black dark:text-white"
                      >
                        {todo.text}
                      </Label>
                    </div>
                  </div>
                ))}
                
              {/* Sonra tamamlanmış görevleri göster veya gizle */}
              {showCompleted && filteredTodos
                .filter(todo => todo.completed)
                .map(todo => (
                  <div 
                    key={todo.id} 
                    className="flex items-center justify-between p-2 rounded border border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 group"
                  >
                    <div className="flex items-center space-x-2 flex-1">
                      <Checkbox 
                        id={`todo-${todo.id}`}
                        checked={todo.completed}
                        onCheckedChange={() => toggleTodo(todo.id)}
                      />
                      <Label 
                        htmlFor={`todo-${todo.id}`}
                        className="cursor-pointer flex-1 line-through text-gray-400"
                      >
                        {todo.text}
                      </Label>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
      
      <CardFooter className="pt-0 pb-4 px-4 justify-between text-xs text-gray-500">
        <div className="flex items-center">
          <i className="ri-information-line mr-1"></i>
          Görevler hiçbir zaman silinmez, sadece tamamlandı olarak işaretlenir.
        </div>
      </CardFooter>
    </Card>
  );
}