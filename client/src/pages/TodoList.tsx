import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { BackToTopicsButton } from "@/components/HomeButton";
import { Plus, Trash2, Edit } from "lucide-react";

interface TodoItem {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
}

export default function TodoList() {
  const [todos, setTodos] = useState<TodoItem[]>([
    {
      id: 1,
      title: "Matematik çalış",
      description: "Türev konusunu tekrar et",
      completed: false,
      createdAt: new Date()
    }
  ]);
  
  const [newTodo, setNewTodo] = useState({ title: "", description: "" });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTodo, setEditingTodo] = useState({ title: "", description: "" });

  const addTodo = () => {
    if (newTodo.title.trim()) {
      const todo: TodoItem = {
        id: Date.now(),
        title: newTodo.title,
        description: newTodo.description,
        completed: false,
        createdAt: new Date()
      };
      setTodos([...todos, todo]);
      setNewTodo({ title: "", description: "" });
    }
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const toggleComplete = (id: number) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const startEdit = (todo: TodoItem) => {
    setEditingId(todo.id);
    setEditingTodo({ title: todo.title, description: todo.description });
  };

  const saveEdit = () => {
    if (editingTodo.title.trim()) {
      setTodos(todos.map(todo => 
        todo.id === editingId 
          ? { ...todo, title: editingTodo.title, description: editingTodo.description }
          : todo
      ));
      setEditingId(null);
      setEditingTodo({ title: "", description: "" });
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTodo({ title: "", description: "" });
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <BackToTopicsButton />
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gradient mb-2">To-Do List</h1>
        <p className="text-muted-foreground">Yapılacaklar listeni yönet ve organize ol</p>
      </div>

      {/* Yeni görev ekleme */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Yeni Görev Ekle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Input
              placeholder="Görev başlığı..."
              value={newTodo.title}
              onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && addTodo()}
            />
            <Textarea
              placeholder="Açıklama (isteğe bağlı)..."
              value={newTodo.description}
              onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
              rows={3}
            />
            <Button onClick={addTodo} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Görev Ekle
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Görevler listesi */}
      <div className="space-y-4">
        {todos.map((todo) => (
          <Card key={todo.id} className={todo.completed ? "opacity-60" : ""}>
            <CardContent className="pt-6">
              {editingId === todo.id ? (
                <div className="space-y-4">
                  <Input
                    value={editingTodo.title}
                    onChange={(e) => setEditingTodo({ ...editingTodo, title: e.target.value })}
                    placeholder="Görev başlığı..."
                  />
                  <Textarea
                    value={editingTodo.description}
                    onChange={(e) => setEditingTodo({ ...editingTodo, description: e.target.value })}
                    placeholder="Açıklama..."
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button onClick={saveEdit} size="sm">Kaydet</Button>
                    <Button onClick={cancelEdit} variant="outline" size="sm">İptal</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start space-x-4">
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => toggleComplete(todo.id)}
                    className="mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-medium ${todo.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {todo.title}
                    </h3>
                    {todo.description && (
                      <p className={`text-sm mt-1 ${todo.completed ? 'line-through text-muted-foreground' : 'text-muted-foreground'}`}>
                        {todo.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {todo.createdAt.toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEdit(todo)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTodo(todo.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {todos.length === 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-muted-foreground">Henüz görev eklenmemiş.</p>
                <p className="text-sm text-muted-foreground mt-1">Yukarıdan ilk görevini ekleyebilirsin!</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* İstatistikler */}
      {todos.length > 0 && (
        <Card className="mt-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{todos.length}</p>
                <p className="text-sm text-muted-foreground">Toplam</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{todos.filter(t => t.completed).length}</p>
                <p className="text-sm text-muted-foreground">Tamamlanan</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-600">{todos.filter(t => !t.completed).length}</p>
                <p className="text-sm text-muted-foreground">Bekleyen</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}