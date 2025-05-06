import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { tr } from 'date-fns/locale';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  date: string; // ISO string format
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
  const today = new Date();
  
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
          date: new Date().toISOString()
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
    setTodos(todos.filter(todo => !todo.completed));
  };
  
  // Tamamlanan ve toplam todo sayıları
  const completedTodos = todos.filter(todo => todo.completed).length;
  const totalTodos = todos.length;
    
  // İstatistik hesaplama
  const completionPercentage = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

  return (
    <Card className="shadow-sm border h-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center">
            <i className="ri-list-check text-primary mr-2"></i>
            Yapılacaklar Listesi
          </CardTitle>
          <div className="text-sm text-gray-500">
            {format(today, "d MMMM yyyy", { locale: tr })}
          </div>
        </div>
        <CardDescription>
          Çalışma öncesi ve sonrası yapılacaklarınızı organize edin
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-4 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-blue-50">
              {completedTodos}/{totalTodos} Tamamlandı
            </Badge>
            {completionPercentage > 0 && (
              <Badge variant={completionPercentage === 100 ? "success" : "secondary"} className="bg-opacity-90">
                %{completionPercentage}
              </Badge>
            )}
          </div>
        </div>
        
        <div className="flex space-x-2 mb-4">
          <Input
            placeholder="Yeni görev ekle..."
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1"
          />
          <Button onClick={handleAddTodo}>
            Ekle
          </Button>
        </div>
        
        <ScrollArea className="h-[300px] pr-4">
          {todos.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <i className="ri-check-double-line text-2xl mb-2 block"></i>
              <p>Henüz görev eklenmemiş</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todos.map(todo => (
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
      
      {todos.some(todo => todo.completed) && (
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
    </Card>
  );
}