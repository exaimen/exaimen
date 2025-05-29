import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { useWebSocket } from "@/context/WebSocketContext";
import { useAuth } from "@/hooks/use-auth";
import { BackToTopicsButton } from "@/components/HomeButton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ThemeToggle";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Flashcard from "@/components/Flashcard";
import FlashcardForm from "@/components/FlashcardForm";
import FlashcardReview from "@/components/FlashcardReviewOld";
import FlashcardReviewNew from "@/components/FlashcardReviewNew";
import CompactFlashcard from "@/components/CompactFlashcard";
import AIFlashcardGenerator from "@/components/AIFlashcardGenerator";

import { useAppContext } from "@/context/AppContext";
import { type Flashcard as FlashcardType, type Topic } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import TodoList from "@/components/TodoList";

export default function MyFlashcards() {
  const queryClient = useQueryClient();
  const { 
    currentUser, 
    topics,
    activeTopics,
    parentTopicStack,
    addToParentStack,
    removeFromParentStack,
    resetParentStack,
    studyMode,
    setStudyMode
  } = useAppContext();
  
  // Random study session state
  const [isRandomStudyActive, setIsRandomStudyActive] = useState(false);
  const [hardCardsInSession, setHardCardsInSession] = useState<FlashcardType[]>([]);

  // Test message to verify file is loading
  useEffect(() => {
    console.log("MyFlashcards component loaded successfully");
  }, []);

  return (
    <div className="animate-fadeIn">
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Kelime Kartlarım</h1>
        
        <div className="text-center py-8">
          <p className="text-lg text-gray-600">
            Dosya yeniden düzenleniyor...
          </p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4"
          >
            Sayfayı Yenile
          </Button>
        </div>
      </div>
    </div>
  );
}