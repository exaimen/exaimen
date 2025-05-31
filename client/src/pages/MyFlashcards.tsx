import { useState, useRef, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Plus, Shuffle, Users, Eye, EyeOff, Heart, Save, Share2, MoreVertical, Edit2, Trash2, BookOpen, Calendar, Star, Target, Zap, Filter } from "lucide-react";
import FlashcardForm from "@/components/FlashcardForm";
import FlashcardReview from "@/components/FlashcardReview";
import FlashcardReviewNew from "@/components/FlashcardReviewNew";
import AIFlashcardGenerator from "@/components/AIFlashcardGenerator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Toggle } from "@/components/ui/toggle";
import { useWebSocket } from "@/context/WebSocketContext";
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
  
  // State for flashcard operations
  const [isFlashcardFormOpen, setIsFlashcardFormOpen] = useState(false);
  const [isAIFlashcardGeneratorOpen, setIsAIFlashcardGeneratorOpen] = useState(false);
  const [editingFlashcard, setEditingFlashcard] = useState<FlashcardType | null>(null);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [flashcardToDelete, setFlashcardToDelete] = useState<FlashcardType | null>(null);
  
  // State for study modes
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [reviewCards, setReviewCards] = useState<FlashcardType[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  
  // State for random study
  const [isRandomStudyOpen, setIsRandomStudyOpen] = useState(false);
  const [randomStudyTopic, setRandomStudyTopic] = useState<number | null>(null);
  const [randomStudyCount, setRandomStudyCount] = useState(10);
  
  // ANKI OTURUM MODU - Session mode for Anki-style review
  const [isAnkiSessionActive, setIsAnkiSessionActive] = useState(false);
  const [ankiSessionCards, setAnkiSessionCards] = useState<FlashcardType[]>([]);
  const [currentAnkiIndex, setCurrentAnkiIndex] = useState(0);
  const [ankiReviewQueue, setAnkiReviewQueue] = useState<FlashcardType[]>([]);
  const [ankiSessionStats, setAnkiSessionStats] = useState({ total: 0, completed: 0, remaining: 0 });
  
  // Pagination and filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [isPublicFilter, setIsPublicFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const itemsPerPage = 20;
  
  // UI states
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [showQuestions, setShowQuestions] = useState(true);
  const [showAnswers, setShowAnswers] = useState(true);
  const [compactView, setCompactView] = useState(false);
  
  // Practice mode navigation
  const [practiceParentTopicStack, setPracticeParentTopicStack] = useState<number[]>([]);
  const [selectedStudyTopic, setSelectedStudyTopic] = useState<Topic | null>(null);
  const [doubleClickTimeout, setDoubleClickTimeout] = useState<NodeJS.Timeout | null>(null);
  
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();

  // Get current user ID
  const userId = currentUser?.id;

  // Get flashcards based on current parent topic
  const getPracticeCurrentParentId = () => {
    if (practiceParentTopicStack.length === 0) return null;
    return practiceParentTopicStack[practiceParentTopicStack.length - 1];
  };

  // Fetch flashcards
  const { data: allFlashcards = [], isLoading: flashcardsLoading } = useQuery({
    queryKey: ['/api/flashcards', { userId, topicId: null, includeChildTopics: false }],
    enabled: !!userId
  });

  const { data: flashcards = [], isLoading } = useQuery({
    queryKey: ['/api/flashcards', { 
      userId, 
      topicId: studyMode === 'all' ? null : (parentTopicStack.length > 0 ? parentTopicStack[parentTopicStack.length - 1] : null),
      includeChildTopics: false 
    }],
    enabled: !!userId
  });

  // Fetch difficulty statistics
  const { data: difficultyStats = { easy: 0, medium: 0, hard: 0 } } = useQuery({
    queryKey: ['/api/stats/difficulty'],
    refetchInterval: 10000,
    enabled: !!userId
  });

  // Get flashcards for practice view
  const getPracticeFlashcards = () => {
    const currentPracticeTopicId = getPracticeCurrentParentId();
    
    if (!currentPracticeTopicId) {
      return [];
    }
    
    return flashcards.filter(card => card.topicId === currentPracticeTopicId);
  };
  
  // Start study with a specific topic
  const startStudyWithTopic = (topic: Topic) => {
    // Get flashcards for this topic ONLY
    const topicFlashcards = flashcards.filter(card => {
      return card.topicId === topic.id;
    });
    
    if (topicFlashcards.length === 0) {
      alert("Bu konuda çalışılacak kart bulunamadı. Lütfen önce birkaç kart ekleyin.");
      return;
    }
    
    // Sort by review date, prioritizing cards that need review
    const sortedCards = [...topicFlashcards].sort((a, b) => {
      if (!a.nextReviewDate) return 1;
      if (!b.nextReviewDate) return -1;
      return new Date(a.nextReviewDate).getTime() - new Date(b.nextReviewDate).getTime();
    });
    
    // Take the first 20 cards that need review the most
    const cardsToStudy = sortedCards.slice(0, 20);
    
    setReviewCards(cardsToStudy);
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setIsReviewMode(true);
  };

  // ANKI ALGORITMA FUNKSİYONLARI
  
  // Start Anki session with specific topic
  const startAnkiSession = (topic: Topic) => {
    const topicFlashcards = flashcards.filter(card => card.topicId === topic.id);
    
    if (topicFlashcards.length === 0) {
      alert("Bu konuda çalışılacak kart bulunamadı.");
      return;
    }
    
    // Anki-style card scheduling - prioritize cards by difficulty and review count
    const scheduledCards = [...topicFlashcards].sort((a, b) => {
      // New cards first
      if (a.difficulty === 'new' && b.difficulty !== 'new') return -1;
      if (b.difficulty === 'new' && a.difficulty !== 'new') return 1;
      
      // Hard cards next
      if (a.difficulty === 'hard' && b.difficulty !== 'hard') return -1;
      if (b.difficulty === 'hard' && a.difficulty !== 'hard') return 1;
      
      // Then by review date
      if (!a.nextReviewDate) return 1;
      if (!b.nextReviewDate) return -1;
      return new Date(a.nextReviewDate).getTime() - new Date(b.nextReviewDate).getTime();
    });
    
    const cardsToStudy = scheduledCards.slice(0, 20);
    
    setAnkiSessionCards(cardsToStudy);
    setCurrentAnkiIndex(0);
    setAnkiReviewQueue([]);
    setAnkiSessionStats({
      total: cardsToStudy.length,
      completed: 0,
      remaining: cardsToStudy.length
    });
    setIsAnkiSessionActive(true);
  };
  
  // Handle Anki card review
  const handleAnkiCardReview = async (cardId: number, difficulty: 'easy' | 'medium' | 'hard') => {
    console.log(`🎯 ANKI REVIEW: Card ${cardId} marked as ${difficulty}`);
    
    const currentCard = ankiSessionCards[currentAnkiIndex];
    if (!currentCard || currentCard.id !== cardId) return;
    
    // Apply Anki algorithm
    if (difficulty === 'hard' || difficulty === 'medium') {
      // Add to review queue for later repetition
      setAnkiReviewQueue(prev => {
        if (prev.find(c => c.id === cardId)) return prev;
        return [...prev, currentCard];
      });
    }
    
    // Review the card in backend
    try {
      await apiRequest(`/api/flashcards/${cardId}/review`, {
        method: 'POST',
        body: { difficulty }
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      forceRefresh();
    } catch (error) {
      console.error('Card review error:', error);
    }
    
    // Move to next card
    handleNextAnkiCard();
  };
  
  // Move to next card in Anki session
  const handleNextAnkiCard = () => {
    const nextIndex = currentAnkiIndex + 1;
    
    if (nextIndex < ankiSessionCards.length) {
      // Continue with original cards
      setCurrentAnkiIndex(nextIndex);
      setAnkiSessionStats(prev => ({
        ...prev,
        completed: nextIndex,
        remaining: prev.total - nextIndex + ankiReviewQueue.length
      }));
    } else if (ankiReviewQueue.length > 0) {
      // Start reviewing queued cards
      console.log(`🔄 ANKI: Starting review queue with ${ankiReviewQueue.length} cards`);
      setAnkiSessionCards(prev => [...prev, ...ankiReviewQueue]);
      setAnkiReviewQueue([]);
      setCurrentAnkiIndex(nextIndex);
      setAnkiSessionStats(prev => ({
        ...prev,
        total: prev.total + ankiReviewQueue.length,
        completed: nextIndex,
        remaining: ankiReviewQueue.length
      }));
    } else {
      // Session completed
      console.log("✅ ANKI: Session completed");
      setIsAnkiSessionActive(false);
      toast({
        title: "Anki oturumu tamamlandı!",
        description: "Tüm kartları gözden geçirdiniz.",
      });
    }
  };
  
  // Get topics for practice based on current navigation
  const getCurrentPracticeTopics = () => {
    const currentParentId = getPracticeCurrentParentId();
    
    // If we're at the root, show only top-level topics
    if (currentParentId === null) {
      return topics.filter(topic => topic.parentId === null);
    }
    
    // Otherwise, show child topics of the current parent
    return topics.filter(topic => topic.parentId === currentParentId);
  };

  // Get practice flashcards for current topic
  const practiceFlashcards = getPracticeFlashcards();

  // Get current practice topics
  const currentPracticeTopics = getCurrentPracticeTopics();

  // Get parent topic name for breadcrumb
  const getParentTopicName = (topicId: number) => {
    const topic = topics.find(t => t.id === topicId);
    return topic ? topic.name : "Bilinmiyor";
  };

  // Edit flashcard
  const handleEditFlashcard = (flashcard: FlashcardType) => {
    setEditingFlashcard(flashcard);
    setIsFlashcardFormOpen(true);
  };

  // Delete flashcard
  const handleDeleteFlashcard = (flashcard: FlashcardType) => {
    setFlashcardToDelete(flashcard);
    setIsConfirmDeleteOpen(true);
  };

  const confirmDeleteFlashcard = async () => {
    if (!flashcardToDelete) return;
    
    try {
      await apiRequest(`/api/flashcards/${flashcardToDelete.id}`, {
        method: 'DELETE'
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      forceRefresh();
      toast({
        title: "Başarılı",
        description: "Kart başarıyla silindi.",
      });
    } catch (error) {
      console.error('Kart silinirken hata oluştu:', error);
      toast({
        title: "Hata",
        description: "Kart silinirken hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setIsConfirmDeleteOpen(false);
      setFlashcardToDelete(null);
    }
  };

  // Toggle flashcard flip
  const toggleFlip = (id: number) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Toggle like
  const toggleLike = async (flashcard: FlashcardType) => {
    try {
      await apiRequest(`/api/flashcards/${flashcard.id}/like`, {
        method: 'POST'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      forceRefresh();
    } catch (error) {
      console.error('Beğeni güncellenirken hata oluştu:', error);
    }
  };

  // Toggle save
  const toggleSave = async (flashcard: FlashcardType) => {
    try {
      await apiRequest(`/api/flashcards/${flashcard.id}/save`, {
        method: 'POST'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      forceRefresh();
    } catch (error) {
      console.error('Kaydetme güncellenirken hata oluştu:', error);
    }
  };

  // Toggle visibility
  const toggleVisibility = async (flashcard: FlashcardType) => {
    try {
      await apiRequest(`/api/flashcards/${flashcard.id}`, {
        method: 'PATCH',
        body: { isPublic: !flashcard.isPublic }
      });
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      forceRefresh();
    } catch (error) {
      console.error('Görünürlük güncellenirken hata oluştu:', error);
    }
  };

  // Share flashcard
  const shareFlashcard = (flashcard: FlashcardType) => {
    const url = `${window.location.origin}/flashcard/${flashcard.id}`;
    if (navigator.share) {
      navigator.share({
        title: flashcard.question,
        text: flashcard.answer,
        url: url,
      });
    } else {
      navigator.clipboard.writeText(url);
      toast({
        title: "Bağlantı kopyalandı",
        description: "Kart bağlantısı panoya kopyalandı.",
      });
    }
  };

  // Review flashcard with SM2 algorithm
  const reviewFlashcard = async (cardId: number, difficulty: 'easy' | 'medium' | 'hard') => {
    try {
      await apiRequest(`/api/flashcards/${cardId}/review`, {
        method: 'POST',
        body: { difficulty }
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      forceRefresh();
      
      toast({
        title: "Kart değerlendirildi",
        description: `Kart "${difficulty}" olarak işaretlendi.`,
      });
    } catch (error) {
      console.error('Kart değerlendirilirken hata oluştu:', error);
      toast({
        title: "Hata",
        description: "Kart değerlendirilirken hata oluştu.",
        variant: "destructive",
      });
    }
  };

  // Filter flashcards
  const getFilteredFlashcards = () => {
    let filtered = flashcards;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(card => 
        card.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.answer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Difficulty filter
    if (difficultyFilter !== "all") {
      filtered = filtered.filter(card => card.difficulty === difficultyFilter);
    }

    // Public filter
    if (isPublicFilter !== "all") {
      filtered = filtered.filter(card => 
        isPublicFilter === "public" ? card.isPublic : !card.isPublic
      );
    }

    // Sort
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "oldest":
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case "difficulty":
        const difficultyOrder = { "new": 0, "easy": 1, "medium": 2, "hard": 3 };
        filtered.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
        break;
      case "alphabetical":
        filtered.sort((a, b) => a.question.localeCompare(b.question));
        break;
    }

    return filtered;
  };

  // Get paginated flashcards
  const getPaginatedFlashcards = () => {
    const filtered = getFilteredFlashcards();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filtered.slice(startIndex, endIndex);
  };

  const filteredFlashcards = getFilteredFlashcards();
  const totalPages = Math.ceil(filteredFlashcards.length / itemsPerPage);
  const paginatedFlashcards = getPaginatedFlashcards();

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, difficultyFilter, isPublicFilter, sortBy]);

  // Get topic name by ID
  const getTopicNameById = (topicId: number): string => {
    const topic = topics.find(t => t.id === topicId);
    return topic ? topic.name : "Unknown Topic";
  };
  
  // Handle click on study topic (for double-click functionality)
  const handleStudyTopicClick = (topic: Topic) => {
    if (doubleClickTimeout) {
      // Double click detected
      clearTimeout(doubleClickTimeout);
      setDoubleClickTimeout(null);
      
      // Open subtopics
      handleOpenStudyTopic(topic);
    } else {
      // First click, set timeout for potential second click
      const timeout = setTimeout(() => {
        // Single click action: select topic for study
        setSelectedStudyTopic(topic);
        setDoubleClickTimeout(null);
      }, 250);
      
      setDoubleClickTimeout(timeout);
    }
  };
  
  // Open study topic folder (double-click)
  const handleOpenStudyTopic = (topic: Topic) => {
    // Check if there are actually subtopics
    const hasSubtopics = topics.some(t => t.parentId === topic.id);
    
    if (hasSubtopics) {
      setPracticeParentTopicStack([...practiceParentTopicStack, topic.id]);
    } else {
      // If no subtopics, just start studying this topic
      setSelectedStudyTopic(topic);
    }
  };

  // Handle next card in review mode
  const handleNextCard = () => {
    if (currentCardIndex < reviewCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setShowAnswer(false);
    } else {
      // Review session completed
      setIsReviewMode(false);
      setCurrentCardIndex(0);
      setReviewCards([]);
      toast({
        title: "Çalışma tamamlandı!",
        description: "Tüm kartları gözden geçirdiniz.",
      });
    }
  };

  // Handle study mode change  
  const handleStudyModeChange = (mode: 'all' | 'topics') => {
    setStudyMode(mode);
    if (mode === 'all') {
      resetParentStack();
    }
  };

  if (!userId) {
    return <div>Lütfen giriş yapın.</div>;
  }

  return (
    <div className="animate-fadeIn">
      <div className="container mx-auto p-4">
        <div className="flex flex-col space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Kelime Kartlarım</h1>
              <p className="text-gray-600 text-sm">
                {filteredFlashcards.length} kart • {difficultyStats.easy} kolay, {difficultyStats.medium} orta, {difficultyStats.hard} zor
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Button 
                onClick={() => setIsFlashcardFormOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Yeni Kart
              </Button>
              <Button 
                variant="outline"
                onClick={() => setIsAIFlashcardGeneratorOpen(true)}
              >
                <Zap className="w-4 h-4 mr-2" />
                AI Oluştur
              </Button>
            </div>
          </div>

          {/* Study Mode Tabs */}
          <Tabs value={studyMode} onValueChange={handleStudyModeChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="all">Tüm Kartlar</TabsTrigger>
              <TabsTrigger value="topics">Konulara Göre</TabsTrigger>
            </TabsList>

            {/* All Cards Tab */}
            <TabsContent value="all" className="space-y-6">
              {/* Navigation for browsing by topics */}
              {parentTopicStack.length > 0 && (
                <div className="flex items-center space-x-2 text-sm">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={resetParentStack}
                    className="hover:bg-gray-100"
                  >
                    Ana Sayfa
                  </Button>
                  {parentTopicStack.map((topicId, index) => (
                    <div key={topicId} className="flex items-center space-x-2">
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const newStack = parentTopicStack.slice(0, index + 1);
                          while (parentTopicStack.length > newStack.length) {
                            removeFromParentStack();
                          }
                        }}
                        className="hover:bg-gray-100"
                      >
                        {getParentTopicName(topicId)}
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Filters and Search */}
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <div className="flex-1">
                  <Input
                    placeholder="Kartlarda ara..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-md"
                  />
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tüm Zorluklar</SelectItem>
                      <SelectItem value="new">Yeni</SelectItem>
                      <SelectItem value="easy">Kolay</SelectItem>
                      <SelectItem value="medium">Orta</SelectItem>
                      <SelectItem value="hard">Zor</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={isPublicFilter} onValueChange={setIsPublicFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      <SelectItem value="public">Herkese Açık</SelectItem>
                      <SelectItem value="private">Özel</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">En Yeni</SelectItem>
                      <SelectItem value="oldest">En Eski</SelectItem>
                      <SelectItem value="difficulty">Zorluk</SelectItem>
                      <SelectItem value="alphabetical">Alfabetik</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* View Options */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Toggle pressed={showQuestions} onPressedChange={setShowQuestions}>
                    <Eye className="w-4 h-4 mr-1" />
                    Sorular
                  </Toggle>
                  <Toggle pressed={showAnswers} onPressedChange={setShowAnswers}>
                    <Eye className="w-4 h-4 mr-1" />
                    Cevaplar
                  </Toggle>
                  <Toggle pressed={compactView} onPressedChange={setCompactView}>
                    Kompakt Görünüm
                  </Toggle>
                </div>
                
                <div className="text-sm text-gray-500">
                  {filteredFlashcards.length} karttan {Math.min((currentPage - 1) * itemsPerPage + 1, filteredFlashcards.length)}-{Math.min(currentPage * itemsPerPage, filteredFlashcards.length)} arası gösteriliyor
                </div>
              </div>

              {/* Topic Navigation for browsing */}
              {parentTopicStack.length === 0 && activeTopics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {activeTopics.map((topic) => (
                    <Card 
                      key={topic.id} 
                      className="cursor-pointer hover:shadow-md transition-shadow border-l-4"
                      style={{ borderLeftColor: topic.color }}
                      onClick={() => addToParentStack(topic.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{topic.name}</span>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {flashcards.filter(card => card.topicId === topic.id).length} kart
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Flashcards Grid */}
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Kartlar yükleniyor...</p>
                </div>
              ) : paginatedFlashcards.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz kart yok</h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || difficultyFilter !== "all" || isPublicFilter !== "all" 
                      ? "Filtrelere uygun kart bulunamadı." 
                      : "İlk kartınızı oluşturarak başlayın."}
                  </p>
                  {(!searchTerm && difficultyFilter === "all" && isPublicFilter === "all") && (
                    <Button onClick={() => setIsFlashcardFormOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      İlk Kartı Oluştur
                    </Button>
                  )}
                </div>
              ) : (
                <div className={`grid gap-4 ${compactView ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'}`}>
                  {paginatedFlashcards.map((flashcard) => (
                    <Card key={flashcard.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
                      <CardContent className="p-0">
                        <div 
                          className={`${compactView ? 'h-32' : 'h-48'} cursor-pointer relative`}
                          onClick={() => toggleFlip(flashcard.id)}
                        >
                          <div className={`absolute inset-0 transition-transform duration-500 ${flippedCards.has(flashcard.id) ? 'rotate-y-180' : ''}`}>
                            {/* Front */}
                            <div className={`absolute inset-0 backface-hidden bg-gradient-to-br from-blue-50 to-blue-100 p-4 flex flex-col justify-center ${!showQuestions ? 'blur-sm' : ''}`}>
                              <div className="text-center">
                                <h3 className={`${compactView ? 'text-sm' : 'text-lg'} font-semibold text-gray-900 mb-2`}>
                                  {flashcard.question}
                                </h3>
                                {flashcard.hasMedia && (
                                  <Badge variant="secondary" className="text-xs">
                                    Medya içerir
                                  </Badge>
                                )}
                              </div>
                            </div>
                            
                            {/* Back */}
                            <div className={`absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-green-50 to-green-100 p-4 flex flex-col justify-center ${!showAnswers ? 'blur-sm' : ''}`}>
                              <div className="text-center">
                                <h3 className={`${compactView ? 'text-sm' : 'text-lg'} font-semibold text-gray-900`}>
                                  {flashcard.answer}
                                </h3>
                              </div>
                            </div>
                          </div>
                          
                          {/* Difficulty badge */}
                          <div className="absolute top-2 left-2">
                            <Badge 
                              variant={
                                flashcard.difficulty === 'easy' ? 'default' :
                                flashcard.difficulty === 'medium' ? 'secondary' :
                                flashcard.difficulty === 'hard' ? 'destructive' : 'outline'
                              }
                              className="text-xs"
                            >
                              {flashcard.difficulty === 'easy' ? 'Kolay' :
                               flashcard.difficulty === 'medium' ? 'Orta' :
                               flashcard.difficulty === 'hard' ? 'Zor' : 'Yeni'}
                            </Badge>
                          </div>
                          
                          {/* Public indicator */}
                          {flashcard.isPublic && (
                            <div className="absolute top-2 right-2">
                              <Badge variant="outline" className="text-xs">
                                <Users className="w-3 h-3 mr-1" />
                                Herkese Açık
                              </Badge>
                            </div>
                          )}
                        </div>
                        
                        <div className="p-4 border-t">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="text-xs">
                                {getTopicNameById(flashcard.topicId)}
                              </Badge>
                              {flashcard.reviewCount > 0 && (
                                <Badge variant="secondary" className="text-xs">
                                  {flashcard.reviewCount} değerlendirme
                                </Badge>
                              )}
                            </div>
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEditFlashcard(flashcard)}>
                                  <Edit2 className="w-4 h-4 mr-2" />
                                  Düzenle
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toggleVisibility(flashcard)}>
                                  {flashcard.isPublic ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                                  {flashcard.isPublic ? 'Gizle' : 'Herkese Aç'}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => shareFlashcard(flashcard)}>
                                  <Share2 className="w-4 h-4 mr-2" />
                                  Paylaş
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteFlashcard(flashcard)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Sil
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleLike(flashcard);
                                }}
                                className="text-gray-500 hover:text-red-500 transition-colors"
                              >
                                <Heart className="w-4 h-4 mr-1" />
                                {flashcard.likes}
                              </Button>
                              
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSave(flashcard);
                                }}
                                className="text-gray-500 hover:text-blue-500 transition-colors"
                              >
                                <Save className="w-4 h-4 mr-1" />
                                {flashcard.saves}
                              </Button>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  reviewFlashcard(flashcard.id, 'hard');
                                }}
                                className="text-red-600 hover:bg-red-50"
                              >
                                Zor
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  reviewFlashcard(flashcard.id, 'medium');
                                }}
                                className="text-yellow-600 hover:bg-yellow-50"
                              >
                                Orta
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  reviewFlashcard(flashcard.id, 'easy');
                                }}
                                className="text-green-600 hover:bg-green-50"
                              >
                                Kolay
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Önceki
                  </Button>
                  
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className="w-8 h-8 p-0"
                        >
                          {page}
                        </Button>
                      );
                    })}
                    {totalPages > 5 && (
                      <>
                        <span className="text-gray-500">...</span>
                        <Button
                          variant={currentPage === totalPages ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                          className="w-8 h-8 p-0"
                        >
                          {totalPages}
                        </Button>
                      </>
                    )}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Sonraki
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Topics Tab */}
            <TabsContent value="topics" className="space-y-6">
              {/* Practice Mode Navigation */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Konulara Göre Çalış</h2>
                  {practiceParentTopicStack.length > 0 && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setPracticeParentTopicStack([])}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Ana Konulara Dön
                    </Button>
                  )}
                </div>

                {/* Breadcrumb for practice navigation */}
                {practiceParentTopicStack.length > 0 && (
                  <div className="flex items-center space-x-2 text-sm mb-4">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setPracticeParentTopicStack([])}
                      className="hover:bg-gray-100"
                    >
                      Ana Konular
                    </Button>
                    {practiceParentTopicStack.map((topicId, index) => (
                      <div key={topicId} className="flex items-center space-x-2">
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const newStack = practiceParentTopicStack.slice(0, index + 1);
                            setPracticeParentTopicStack(newStack);
                          }}
                          className="hover:bg-gray-100"
                        >
                          {getParentTopicName(topicId)}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Current Practice Topics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {currentPracticeTopics.map((topic) => {
                    const topicCardCount = flashcards.filter(card => card.topicId === topic.id).length;
                    const hasSubtopics = topics.some(t => t.parentId === topic.id);
                    
                    return (
                      <Card 
                        key={topic.id}
                        className="cursor-pointer hover:shadow-md transition-all border-l-4 group relative"
                        style={{ borderLeftColor: topic.color }}
                        onClick={() => handleStudyTopicClick(topic)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-medium">{topic.name}</h3>
                            {hasSubtopics && <ChevronRight className="w-4 h-4 text-gray-400" />}
                          </div>
                          
                          <div className="text-sm text-gray-600 mb-3">
                            {topicCardCount} kart
                            {hasSubtopics && " • Alt konular var"}
                          </div>
                          
                          {selectedStudyTopic?.id === topic.id && (
                            <div className="space-y-2">
                              <div className="text-xs text-gray-500">
                                Çalışmaya başlamak için tek tıklayın
                                {hasSubtopics && " • Alt konuları görmek için çift tıklayın"}
                              </div>
                              
                              {topicCardCount > 0 && (
                                <div className="space-y-2">
                                  <Button 
                                    size="sm" 
                                    className="w-full"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      startStudyWithTopic(topic);
                                    }}
                                  >
                                    <BookOpen className="w-4 h-4 mr-2" />
                                    Normal Çalışma
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="w-full"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      startAnkiSession(topic);
                                    }}
                                  >
                                    <Target className="w-4 h-4 mr-2" />
                                    Anki Oturumu
                                  </Button>
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Practice Flashcards Display */}
                {practiceFlashcards.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-md font-medium mb-4">
                      {getParentTopicName(getPracticeCurrentParentId()!)} Konusundaki Kartlar ({practiceFlashcards.length})
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {practiceFlashcards.slice(0, 6).map((flashcard) => (
                        <Card key={flashcard.id} className="overflow-hidden">
                          <CardContent className="p-4">
                            <div className="text-sm font-medium mb-2">{flashcard.question}</div>
                            <div className="text-xs text-gray-600 mb-3">{flashcard.answer}</div>
                            <div className="flex items-center justify-between">
                              <Badge 
                                variant={
                                  flashcard.difficulty === 'easy' ? 'default' :
                                  flashcard.difficulty === 'medium' ? 'secondary' :
                                  flashcard.difficulty === 'hard' ? 'destructive' : 'outline'
                                }
                                className="text-xs"
                              >
                                {flashcard.difficulty === 'easy' ? 'Kolay' :
                                 flashcard.difficulty === 'medium' ? 'Orta' :
                                 flashcard.difficulty === 'hard' ? 'Zor' : 'Yeni'}
                              </Badge>
                              
                              <div className="text-xs text-gray-500">
                                {flashcard.reviewCount} değerlendirme
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    
                    {practiceFlashcards.length > 6 && (
                      <div className="text-center mt-4">
                        <p className="text-sm text-gray-500">
                          +{practiceFlashcards.length - 6} kart daha
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Anki Session Mode */}
      {isAnkiSessionActive && ankiSessionCards.length > 0 && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="w-full h-full flex flex-col">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsAnkiSessionActive(false)}
              className="absolute top-2 right-2 text-white z-10 hover:bg-gray-800"
            >
              <i className="ri-close-line text-lg"></i>
            </Button>
            
            <div className="flex-1 overflow-hidden">
              <FlashcardReviewNew
                flashcard={{
                  ...ankiSessionCards[currentAnkiIndex],
                  currentIndex: currentAnkiIndex,
                  totalCards: ankiSessionCards.length,
                  topicName: topics.find(t => t.id === ankiSessionCards[currentAnkiIndex].topicId)?.name || "Anki Oturumu"
                }}
                onNextCard={handleNextAnkiCard}
                sessionMode={true}
                onDifficultySelect={handleAnkiCardReview}
              />
            </div>
            
            {/* Anki Session Stats */}
            <div className="absolute bottom-4 left-4 right-4 bg-black/80 text-white p-3 rounded-lg max-w-sm mx-auto">
              <div className="text-sm">
                <div className="font-medium mb-1">Anki Oturumu</div>
                <div className="text-xs text-gray-300">
                  Tamamlanan: {ankiSessionStats.completed}/{ankiSessionStats.total}
                  {ankiReviewQueue.length > 0 && ` • Tekrar kuyruğu: ${ankiReviewQueue.length}`}
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${(ankiSessionStats.completed / ankiSessionStats.total) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SM2 Review Mode */}
      {isReviewMode && reviewCards.length > 0 && !isAnkiSessionActive && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="w-full h-full flex flex-col">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsReviewMode(false)}
              className="absolute top-2 right-2 text-white z-10 hover:bg-gray-800"
            >
              <i className="ri-close-line text-lg"></i>
            </Button>
            
            <div className="flex-1 overflow-hidden">
              <FlashcardReview
                flashcard={{
                  ...reviewCards[currentCardIndex],
                  currentIndex: currentCardIndex,
                  totalCards: reviewCards.length,
                  topicName: topics.find(t => t.id === reviewCards[currentCardIndex].topicId)?.name || "Konu"
                }}
                onNextCard={handleNextCard}
                sessionMode={false}
                onDifficultySelect={(cardId: number, difficulty: string) => {
                  reviewFlashcard(cardId, difficulty as 'easy' | 'medium' | 'hard');
                  if (currentCardIndex < reviewCards.length - 1) {
                    setCurrentCardIndex(currentCardIndex + 1);
                    setShowAnswer(false);
                  } else {
                    setIsReviewMode(false);
                    setCurrentCardIndex(0);
                    setReviewCards([]);
                    toast({
                      title: "Çalışma tamamlandı!",
                      description: "Tüm kartları gözden geçirdiniz.",
                    });
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Random Study Dialog */}
      <Dialog open={isRandomStudyOpen} onOpenChange={setIsRandomStudyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rastgele Çalışma</DialogTitle>
            <DialogDescription>
              {(() => {
                if (!randomStudyTopic) return "Çalışmak istediğiniz konu seçilmedi.";
                
                const totalCards = allFlashcards.filter(card => {
                  if (card.topicId === randomStudyTopic) return true;
                  const isInSubtopic = (topicId: number): boolean => {
                    const childTopics = topics.filter(t => t.parentId === topicId);
                    return childTopics.some(child => 
                      card.topicId === child.id || isInSubtopic(child.id)
                    );
                  };
                  return isInSubtopic(randomStudyTopic);
                }).length;
                
                return `${topics.find(t => t.id === randomStudyTopic)?.name} konusundan kaç kart çalışmak istiyorsun? (Toplam: ${totalCards} kart)`;
              })()}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Kart Sayısı</label>
              <Select value={randomStudyCount.toString()} onValueChange={(value) => setRandomStudyCount(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {randomStudyTopic && (() => {
                    const totalCards = allFlashcards.filter(card => {
                      if (card.topicId === randomStudyTopic) return true;
                      const isInSubtopic = (topicId: number): boolean => {
                        const childTopics = topics.filter(t => t.parentId === topicId);
                        return childTopics.some(child => 
                          card.topicId === child.id || isInSubtopic(child.id)
                        );
                      };
                      return isInSubtopic(randomStudyTopic);
                    }).length;
                    
                    const options = [];
                    for (let i = 5; i <= Math.min(totalCards, 50); i += 5) {
                      options.push(
                        <SelectItem key={i} value={i.toString()}>
                          {i} kart
                        </SelectItem>
                      );
                    }
                    return options;
                  })()}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRandomStudyOpen(false)}>
              İptal
            </Button>
            <Button 
              onClick={() => {
                if (randomStudyTopic) {
                  // Get all cards for the topic and its subtopics
                  const topicCards = allFlashcards.filter(card => {
                    if (card.topicId === randomStudyTopic) return true;
                    const isInSubtopic = (topicId: number): boolean => {
                      const childTopics = topics.filter(t => t.parentId === topicId);
                      return childTopics.some(child => 
                        card.topicId === child.id || isInSubtopic(child.id)
                      );
                    };
                    return isInSubtopic(randomStudyTopic);
                  });
                  
                  // Shuffle and take the selected count
                  const shuffledCards = [...topicCards].sort(() => Math.random() - 0.5);
                  const selectedCards = shuffledCards.slice(0, randomStudyCount);
                  
                  // Start review with selected cards
                  setReviewCards(selectedCards);
                  setCurrentCardIndex(0);
                  setShowAnswer(false);
                  setIsReviewMode(true);
                  setIsRandomStudyOpen(false);
                }
              }}
            >
              Çalışmaya Başla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialogs */}
      <FlashcardForm
        open={isFlashcardFormOpen}
        onOpenChange={setIsFlashcardFormOpen}
        editingFlashcard={editingFlashcard}
        onClose={() => {
          setEditingFlashcard(null);
          setIsFlashcardFormOpen(false);
        }}
      />

      <AIFlashcardGenerator
        open={isAIFlashcardGeneratorOpen}
        onOpenChange={setIsAIFlashcardGeneratorOpen}
      />

      <AlertDialog open={isConfirmDeleteOpen} onOpenChange={setIsConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kartı Sil</AlertDialogTitle>
            <AlertDialogDescription>
              Bu kartı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteFlashcard} className="bg-red-600 hover:bg-red-700">
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Todo List - positioned at bottom right */}
      <div className="fixed bottom-4 right-4 z-40">
        <TodoList />
      </div>
    </div>
  );
}