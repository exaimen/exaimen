import { useState, useEffect } from "react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useAppContext } from "@/context/AppContext";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/context/WebSocketContext";
import { type Flashcard } from "@shared/schema";
import ReactMarkdown from 'react-markdown';

interface FlashcardFormProps {
  isOpen: boolean;
  onClose: () => void;
  flashcard?: Flashcard;
  onCreateAnother?: () => void; // Yeni kart oluşturma için callback
}

export default function FlashcardForm({ isOpen, onClose, flashcard, onCreateAnother }: FlashcardFormProps) {
  const { currentUser, topics, parentTopicStack, activeTopics } = useAppContext();
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  
  const [topicId, setTopicId] = useState<string>(flashcard?.topicId.toString() || "");
  const [question, setQuestion] = useState<string>(flashcard?.question || "");
  const [answer, setAnswer] = useState<string>(flashcard?.answer || "");
  const [questionImageUrl, setQuestionImageUrl] = useState<string>(flashcard?.questionImageUrl || "");
  const [answerImageUrl, setAnswerImageUrl] = useState<string>(flashcard?.answerImageUrl || "");
  const [questionLink, setQuestionLink] = useState<string>(flashcard?.questionLink || "");
  const [answerLink, setAnswerLink] = useState<string>(flashcard?.answerLink || "");
  const [hasMedia, setHasMedia] = useState<boolean>(flashcard?.hasMedia || false);
  const [isPublic, setIsPublic] = useState<boolean>(flashcard?.isPublic || false);
  const [preview, setPreview] = useState<{
    question: string, 
    answer: string,
    questionImageUrl?: string,
    answerImageUrl?: string,
    questionLink?: string,
    answerLink?: string
  } | null>(null);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState<boolean>(false);
  
  // Sadece flashcard değiştiğinde çalışacak
  useEffect(() => {
    if (flashcard) {
      // Mevcut kart düzenleniyorsa, verilerini doldur
      setTopicId(flashcard.topicId.toString());
      setQuestion(flashcard.question);
      setAnswer(flashcard.answer);
      setQuestionImageUrl(flashcard.questionImageUrl || "");
      setAnswerImageUrl(flashcard.answerImageUrl || "");
      setQuestionLink(flashcard.questionLink || "");
      setAnswerLink(flashcard.answerLink || "");
      setHasMedia(flashcard.hasMedia || false);
      setIsPublic(flashcard.isPublic);
    } else {
      // Diğer form alanlarını temizle
      setQuestion("");
      setAnswer("");
      setQuestionImageUrl("");
      setAnswerImageUrl("");
      setQuestionLink("");
      setAnswerLink("");
      setHasMedia(false);
      setIsPublic(false);
    }
    
    // Önizlemeyi kapat
    setPreview(null);
  }, [flashcard]);

  // Sadece component mount olduğunda otomatik konu seç
  useEffect(() => {
    if (!flashcard && !topicId && parentTopicStack.length > 0 && topics.length > 0 && currentUser) {
      const currentParentId = parentTopicStack[parentTopicStack.length - 1];
      const currentTopic = topics.find(t => 
        t.id === currentParentId && 
        t.userId === currentUser.id
      );
      
      if (currentTopic) {
        console.log("Otomatik konu seçildi:", currentTopic.name);
        setTopicId(currentParentId.toString());
      }
    }
  }, []); // Boş dependency array - sadece mount'ta çalışır
  
  // Show preview
  const handlePreview = () => {
    if (!question.trim() || !answer.trim()) {
      toast({
        title: "Eksik Bilgi",
        description: "Önizleme için soru ve cevap alanları doldurulmalıdır.",
        variant: "destructive",
      });
      return;
    }
    
    // Medya var mı kontrol et
    const hasAnyMedia = !!(questionImageUrl || answerImageUrl || questionLink || answerLink);
    
    // Önizleme için medya bilgilerini ekle
    setPreview({
      question: question.trim(),
      answer: answer.trim(),
      questionImageUrl: questionImageUrl || undefined,
      answerImageUrl: answerImageUrl || undefined,
      questionLink: questionLink || undefined,
      answerLink: answerLink || undefined
    });
    
    // hasMedia değerini güncelle
    if (hasAnyMedia !== hasMedia) {
      setHasMedia(hasAnyMedia);
    }
  };
  
  const createFlashcardMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Giriş yapmalısınız");
      if (!topicId) throw new Error("Lütfen bir konu seçin");
      
      // Medya var mı kontrol et
      const hasAnyMedia = !!(questionImageUrl || answerImageUrl || questionLink || answerLink);
      
      // En az bir içerik olmalı (metin veya medya)
      if (!hasAnyMedia && !question.trim() && !answer.trim()) {
        throw new Error("Lütfen en az bir metin veya medya içeriği ekleyin");
      }
      
      // Temel veri nesnesi oluştur
      const baseData = {
        topicId: parseInt(topicId),
        userId: currentUser.id,
        question: question.trim(),
        answer: answer.trim(),
        hasMedia: hasAnyMedia,
        isPublic
      };
      
      // Medya alanlarını ayrı ayrı ekle
      const data: Record<string, any> = { ...baseData };
      
      if (questionImageUrl) {
        data.questionImageUrl = questionImageUrl;
      }
      
      if (answerImageUrl) {
        data.answerImageUrl = answerImageUrl;
      }
      
      if (questionLink) {
        data.questionLink = questionLink;
      }
      
      if (answerLink) {
        data.answerLink = answerLink;
      }
      
      console.log("Kart verisi gönderiliyor:", data);
      
      if (flashcard) {
        // Mevcut flashcard'ı güncelle
        return apiRequest("PATCH", `/api/flashcards/${flashcard.id}`, data);
      } else {
        // Yeni flashcard oluştur
        return apiRequest("POST", "/api/flashcards", data);
      }
    },
    onSuccess: (response) => {
      // Sadece güncelleme için bildirim göster, yeni kart için animasyon göster
      if (flashcard) {
        const toastInstance = toast({
          title: "Başarılı",
          description: "Kart başarıyla güncellendi!",
        });
        
        // Toast'u 2 saniye sonra otomatik kapat
        setTimeout(() => {
          if (toastInstance?.dismiss) {
            toastInstance.dismiss();
          }
        }, 2000);
      } else {
        // Yeni kart için başarı animasyonunu göster
        setShowSuccessAnimation(true);
        
        // 3 saniye sonra animasyonu kapat
        setTimeout(() => {
          setShowSuccessAnimation(false);
        }, 3000);
      }
      
      // Tüm flashcard verilerini yenile
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      
      // Formu hemen temizle ve hazır hale getir
      resetForm();
      
      // Eğer yeni kart oluşturma ise ve onCreateAnother callback'i varsa
      if (!flashcard && onCreateAnother) {
        onCreateAnother(); // Yeni kart oluşturma modunda kal
      } else {
        // Normal davranış: formu kapat ve topic counts güncelle
        onClose();
        
        // Form kapatıldığında topic counts'u güncelle
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
          queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
        }, 100);
      }
    },
    onError: (error) => {
      toast({
        title: "Hata",
        description: `Flashcard ${flashcard ? 'güncellenirken' : 'oluşturulurken'} hata oluştu: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  const resetForm = () => {
    // Konu seçimini koru - sadece içerik alanlarını temizle
    // setTopicId(""); // Bu satırı kaldırdık
    setQuestion("");
    setAnswer("");
    setQuestionImageUrl("");
    setAnswerImageUrl("");
    setQuestionLink("");
    setAnswerLink("");
    setHasMedia(false);
    setIsPublic(false);
    setPreview(null);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createFlashcardMutation.mutate();
  };
  
  const handleDialogClose = (open: boolean) => {
    if (!open) {
      onClose();
      
      // Form kapatıldığında topic counts'u güncelle
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
        queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      }, 100);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{flashcard ? "Kart Düzenle" : "Yeni Kart Oluştur"}</DialogTitle>
          <DialogDescription>
            Not kartınızı aşağıdaki alanları doldurarak oluşturun.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto pr-2">
        
        {/* Önizleme ekranı */}
        {preview && (
          <div className="mt-2 border rounded-lg overflow-hidden">
            <div className="p-4 bg-gray-50 border-b">
              <h3 className="font-medium text-lg text-gray-900">Önizleme</h3>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Soru:</h4>
                <div className="prose prose-sm max-w-none text-gray-900">
                  <ReactMarkdown>{preview.question}</ReactMarkdown>
                </div>
                
                {/* Soru için medya önizlemeleri */}
                {preview.questionImageUrl && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">Soru Resmi:</p>
                    <img 
                      src={preview.questionImageUrl} 
                      alt="Soru resmi" 
                      className="max-h-32 rounded border"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        toast({
                          title: "Resim Yüklenemedi",
                          description: "Belirtilen URL'den resim yüklenemedi.",
                          variant: "destructive",
                        });
                      }}
                    />
                  </div>
                )}
                
                {preview.questionLink && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">Soru Bağlantısı:</p>
                    <a 
                      href={preview.questionLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      {preview.questionLink}
                    </a>
                  </div>
                )}
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500">Cevap:</h4>
                <div className="prose prose-sm max-w-none text-gray-900">
                  <ReactMarkdown>{preview.answer}</ReactMarkdown>
                </div>
                
                {/* Cevap için medya önizlemeleri */}
                {preview.answerImageUrl && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">Cevap Resmi:</p>
                    <img 
                      src={preview.answerImageUrl} 
                      alt="Cevap resmi" 
                      className="max-h-32 rounded border"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        toast({
                          title: "Resim Yüklenemedi",
                          description: "Belirtilen URL'den resim yüklenemedi.",
                          variant: "destructive",
                        });
                      }}
                    />
                  </div>
                )}
                
                {preview.answerLink && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">Cevap Bağlantısı:</p>
                    <a 
                      href={preview.answerLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      {preview.answerLink}
                    </a>
                  </div>
                )}
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full" 
                onClick={() => setPreview(null)}
              >
                Düzenlemeye Dön
              </Button>
            </div>
          </div>
        )}
        
        {/* Form */}
        {!preview && (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="topic">Konu</Label>
                <Select 
                  value={topicId} 
                  onValueChange={setTopicId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Bir konu seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Eğer bir alt konuda isek, otomatik olarak o konu seçili gelsin */}
                    {parentTopicStack.length > 0 && (() => {
                      const currentLocationId = parentTopicStack[parentTopicStack.length - 1];
                      const currentTopic = topics.find(t => 
                        t.id === currentLocationId && 
                        t.userId === currentUser?.id
                      );
                      
                      if (!currentTopic) return null;
                      
                      return (
                        <>
                          <SelectItem value={currentLocationId.toString()}>
                            <span className="font-bold">
                              📍 {currentTopic.path || currentTopic.name} (Mevcut Konum)
                            </span>
                          </SelectItem>
                          <SelectItem value="divider" disabled>
                            ────────────────
                          </SelectItem>
                        </>
                      );
                    })()}
                    
                    {(() => {
                      // Aktif konuları filtrele ve sırala
                      const activeTopics = topics.filter(topic => 
                        topic.userId === currentUser?.id
                      );
                      
                      // Ana konuları belirtilen sırada organize et
                      const mainTopicOrder = ['Fizik', 'Biyoloji', 'Tarih', 'Bilgisayar Bilimi', 'Kimya', 'Ədəbiyyat', 'English'];
                      const mainTopics = mainTopicOrder
                        .map(name => activeTopics.find(t => t.name === name && t.parentId === null))
                        .filter(Boolean);
                      
                      // Sırada olmayan ana konuları ekle
                      const otherMainTopics = activeTopics
                        .filter(t => t.parentId === null && !mainTopicOrder.includes(t.name));
                      
                      const allMainTopics = [...mainTopics, ...otherMainTopics];
                      
                      // Alt konuları toplama fonksiyonu
                      const getSubTopics = (parentId: number): any[] => {
                        return activeTopics
                          .filter(t => t.parentId === parentId)
                          .sort((a, b) => a.name.localeCompare(b.name));
                      };
                      
                      // Tüm hiyerarşiyi render et
                      const renderTopicHierarchy = () => {
                        const result = [];
                        
                        allMainTopics.forEach((mainTopic, index) => {
                          // Mevcut konum değilse ana konuyu göster
                          if (parentTopicStack.length === 0 || mainTopic.id !== parentTopicStack[parentTopicStack.length - 1]) {
                            result.push(
                              <SelectItem key={mainTopic.id} value={mainTopic.id.toString()}>
                                <span className="font-semibold">{mainTopic.name}</span>
                              </SelectItem>
                            );
                          }
                          
                          // Alt konuları getir ve render et
                          const subTopics = getSubTopics(mainTopic.id);
                          subTopics.forEach(subTopic => {
                            if (parentTopicStack.length === 0 || subTopic.id !== parentTopicStack[parentTopicStack.length - 1]) {
                              result.push(
                                <SelectItem key={subTopic.id} value={subTopic.id.toString()}>
                                  <span className="ml-4 text-gray-600">
                                    └ {subTopic.name}
                                  </span>
                                </SelectItem>
                              );
                            }
                            
                            // Daha derin alt konuları render et (recursive)
                            const renderDeepSubTopics = (parentId: number, level: number) => {
                              const deepSubs = getSubTopics(parentId);
                              deepSubs.forEach(deepSub => {
                                if (parentTopicStack.length === 0 || deepSub.id !== parentTopicStack[parentTopicStack.length - 1]) {
                                  const indent = '  '.repeat(level + 2);
                                  result.push(
                                    <SelectItem key={deepSub.id} value={deepSub.id.toString()}>
                                      <span className="ml-4 text-gray-500">
                                        {indent}└ {deepSub.name}
                                      </span>
                                    </SelectItem>
                                  );
                                }
                                renderDeepSubTopics(deepSub.id, level + 1);
                              });
                            };
                            
                            renderDeepSubTopics(subTopic.id, 1);
                          });
                          
                          // Ana konular arası küçük boşluk (son ana konu hariç)
                          if (index < allMainTopics.length - 1 && subTopics.length > 0) {
                            result.push(
                              <SelectItem key={`spacing-${mainTopic.id}`} disabled value={`spacing-${mainTopic.id}`}>
                                <span className="text-transparent text-xs">·</span>
                              </SelectItem>
                            );
                          }
                        });
                        
                        return result;
                      };
                      
                      return renderTopicHierarchy();
                    })()}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="question">Soru</Label>
                
                {/* Anki Universal tarzı araç çubuğu */}
                <div className="bg-blue-500 py-2 px-3 rounded-t-md">
                  <div className="flex items-center space-x-1 text-white">
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Kalın"
                      onClick={() => {
                        // Seçili metin varsa onu kalın yap
                        const textArea = document.getElementById('question-textarea') as HTMLTextAreaElement;
                        if (textArea.selectionStart !== undefined && textArea.selectionEnd !== undefined) {
                          const start = textArea.selectionStart;
                          const end = textArea.selectionEnd;
                          
                          if (start !== end) {
                            // Bir metin seçilmiş - onu kalın yap
                            const selectedText = question.substring(start, end);
                            const newText = question.substring(0, start) + "**" + selectedText + "**" + question.substring(end);
                            setQuestion(newText);
                            
                            // Odağı geri getir ve seçimi güncelle
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, end + 2);
                            }, 0);
                          } else {
                            // Hiçbir şey seçilmemiş - özel yer tutucu ekle ve seç
                            const newText = question.substring(0, start) + "**Kalın Metin**" + question.substring(end);
                            setQuestion(newText);
                            
                            // Yeni eklenen metni seç
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, start + 13);
                            }, 0);
                          }
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 12a4 4 0 0 0 0-8H6v8"/><path d="M15 20a4 4 0 0 0 0-8H6v8Z"/></svg>
                    </button>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="İtalik"
                      onClick={() => {
                        // Seçili metin varsa onu italik yap
                        const textArea = document.getElementById('question-textarea') as HTMLTextAreaElement;
                        if (textArea.selectionStart !== undefined && textArea.selectionEnd !== undefined) {
                          const start = textArea.selectionStart;
                          const end = textArea.selectionEnd;
                          
                          if (start !== end) {
                            // Bir metin seçilmiş - onu italik yap
                            const selectedText = question.substring(start, end);
                            const newText = question.substring(0, start) + "*" + selectedText + "*" + question.substring(end);
                            setQuestion(newText);
                            
                            // Odağı geri getir ve seçimi güncelle
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 1, end + 1);
                            }, 0);
                          } else {
                            // Hiçbir şey seçilmemiş - özel yer tutucu ekle ve seç
                            const newText = question.substring(0, start) + "*İtalik Metin*" + question.substring(end);
                            setQuestion(newText);
                            
                            // Yeni eklenen metni seç
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 1, start + 13);
                            }, 0);
                          }
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/></svg>
                    </button>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Altı Çizili"
                      onClick={() => {
                        // Seçili metin varsa altını çiz
                        const textArea = document.getElementById('question-textarea') as HTMLTextAreaElement;
                        if (textArea.selectionStart !== undefined && textArea.selectionEnd !== undefined) {
                          const start = textArea.selectionStart;
                          const end = textArea.selectionEnd;
                          
                          if (start !== end) {
                            // Bir metin seçilmiş - altını çiz
                            const selectedText = question.substring(start, end);
                            const newText = question.substring(0, start) + "__" + selectedText + "__" + question.substring(end);
                            setQuestion(newText);
                            
                            // Odağı geri getir ve seçimi güncelle
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, end + 2);
                            }, 0);
                          } else {
                            // Hiçbir şey seçilmemiş - özel yer tutucu ekle ve seç
                            const newText = question.substring(0, start) + "__Altı Çizili Metin__" + question.substring(end);
                            setQuestion(newText);
                            
                            // Yeni eklenen metni seç
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, start + 19);
                            }, 0);
                          }
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" x2="20" y1="20" y2="20"/></svg>
                    </button>
                    
                    <div className="w-px h-5 bg-blue-400 mx-1"></div>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Resim Ekle"
                      onClick={() => {
                        // Gizli dosya giriş alanını kullan
                        const fileInput = document.createElement('input');
                        fileInput.type = 'file';
                        fileInput.accept = 'image/*';
                        fileInput.onchange = (e) => {
                          const file = (e.target as HTMLInputElement).files?.[0];
                          if (file) {
                            // Dosyayı Base64'e dönüştür
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const base64 = event.target?.result as string;
                              setQuestionImageUrl(base64);
                              setHasMedia(true);
                            };
                            reader.readAsDataURL(file);
                          }
                        };
                        fileInput.click();
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                    </button>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Bağlantı Ekle"
                      onClick={() => {
                        const url = prompt("Bağlantı URL'sini girin:");
                        if (url) {
                          setQuestionLink(url);
                          setHasMedia(true);
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                    </button>
                  </div>
                </div>
                
                <Textarea 
                  id="question-textarea"
                  placeholder="Sorunuzu buraya girin"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={3}
                  className="rounded-t-none border-t-0"
                />
                
                {/* Soru için medya alanları */}
                <div className="grid grid-cols-1 gap-2 mt-1">
                  {questionImageUrl && (
                    <div className="flex items-center gap-2 border p-2 rounded">
                      <div className="flex-shrink-0 text-blue-500">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                      </div>
                      <Input
                        value={questionImageUrl}
                        onChange={(e) => setQuestionImageUrl(e.target.value)}
                        placeholder="Resim URL'si"
                        className="flex-grow h-8 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setQuestionImageUrl("");
                          if (!questionLink && !answerImageUrl && !answerLink) setHasMedia(false);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                    </div>
                  )}
                  
                  {questionLink && (
                    <div className="flex items-center gap-2 border p-2 rounded">
                      <div className="flex-shrink-0 text-blue-500">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                      </div>
                      <Input
                        value={questionLink}
                        onChange={(e) => setQuestionLink(e.target.value)}
                        placeholder="Bağlantı URL'si"
                        className="flex-grow h-8 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setQuestionLink("");
                          if (!questionImageUrl && !answerImageUrl && !answerLink) setHasMedia(false);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="answer">Cevap</Label>
                
                {/* Anki Universal tarzı araç çubuğu */}
                <div className="bg-blue-500 py-2 px-3 rounded-t-md">
                  <div className="flex items-center space-x-1 text-white">
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Kalın"
                      onClick={() => {
                        // Seçili metin varsa onu kalın yap
                        const textArea = document.getElementById('answer-textarea') as HTMLTextAreaElement;
                        if (textArea.selectionStart !== undefined && textArea.selectionEnd !== undefined) {
                          const start = textArea.selectionStart;
                          const end = textArea.selectionEnd;
                          
                          if (start !== end) {
                            // Bir metin seçilmiş - onu kalın yap
                            const selectedText = answer.substring(start, end);
                            const newText = answer.substring(0, start) + "**" + selectedText + "**" + answer.substring(end);
                            setAnswer(newText);
                            
                            // Odağı geri getir ve seçimi güncelle
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, end + 2);
                            }, 0);
                          } else {
                            // Hiçbir şey seçilmemiş - özel yer tutucu ekle ve seç
                            const newText = answer.substring(0, start) + "**Kalın Metin**" + answer.substring(end);
                            setAnswer(newText);
                            
                            // Yeni eklenen metni seç
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, start + 13);
                            }, 0);
                          }
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 12a4 4 0 0 0 0-8H6v8"/><path d="M15 20a4 4 0 0 0 0-8H6v8Z"/></svg>
                    </button>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="İtalik"
                      onClick={() => {
                        // Seçili metin varsa onu italik yap
                        const textArea = document.getElementById('answer-textarea') as HTMLTextAreaElement;
                        if (textArea.selectionStart !== undefined && textArea.selectionEnd !== undefined) {
                          const start = textArea.selectionStart;
                          const end = textArea.selectionEnd;
                          
                          if (start !== end) {
                            // Bir metin seçilmiş - onu italik yap
                            const selectedText = answer.substring(start, end);
                            const newText = answer.substring(0, start) + "*" + selectedText + "*" + answer.substring(end);
                            setAnswer(newText);
                            
                            // Odağı geri getir ve seçimi güncelle
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 1, end + 1);
                            }, 0);
                          } else {
                            // Hiçbir şey seçilmemiş - özel yer tutucu ekle ve seç
                            const newText = answer.substring(0, start) + "*İtalik Metin*" + answer.substring(end);
                            setAnswer(newText);
                            
                            // Yeni eklenen metni seç
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 1, start + 13);
                            }, 0);
                          }
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/></svg>
                    </button>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Altı Çizili"
                      onClick={() => {
                        // Seçili metin varsa altını çiz
                        const textArea = document.getElementById('answer-textarea') as HTMLTextAreaElement;
                        if (textArea.selectionStart !== undefined && textArea.selectionEnd !== undefined) {
                          const start = textArea.selectionStart;
                          const end = textArea.selectionEnd;
                          
                          if (start !== end) {
                            // Bir metin seçilmiş - altını çiz
                            const selectedText = answer.substring(start, end);
                            const newText = answer.substring(0, start) + "__" + selectedText + "__" + answer.substring(end);
                            setAnswer(newText);
                            
                            // Odağı geri getir ve seçimi güncelle
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, end + 2);
                            }, 0);
                          } else {
                            // Hiçbir şey seçilmemiş - özel yer tutucu ekle ve seç
                            const newText = answer.substring(0, start) + "__Altı Çizili Metin__" + answer.substring(end);
                            setAnswer(newText);
                            
                            // Yeni eklenen metni seç
                            setTimeout(() => {
                              textArea.focus();
                              textArea.setSelectionRange(start + 2, start + 19);
                            }, 0);
                          }
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4v6a6 6 0 0 0 12 0V4"/><line x1="4" x2="20" y1="20" y2="20"/></svg>
                    </button>
                    
                    <div className="w-px h-5 bg-blue-400 mx-1"></div>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Resim Ekle"
                      onClick={() => {
                        // Gizli dosya giriş alanını kullan
                        const fileInput = document.createElement('input');
                        fileInput.type = 'file';
                        fileInput.accept = 'image/*';
                        fileInput.onchange = (e) => {
                          const file = (e.target as HTMLInputElement).files?.[0];
                          if (file) {
                            // Dosyayı Base64'e dönüştür
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const base64 = event.target?.result as string;
                              setAnswerImageUrl(base64);
                              setHasMedia(true);
                            };
                            reader.readAsDataURL(file);
                          }
                        };
                        fileInput.click();
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                    </button>
                    
                    <button
                      type="button"
                      className="p-1 hover:bg-blue-400 rounded transition-colors"
                      title="Bağlantı Ekle"
                      onClick={() => {
                        const url = prompt("Bağlantı URL'sini girin:");
                        if (url) {
                          setAnswerLink(url);
                          setHasMedia(true);
                        }
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                    </button>
                  </div>
                </div>
                
                <Textarea 
                  id="answer-textarea"
                  placeholder="Cevabınızı buraya girin"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={4}
                  className="rounded-t-none border-t-0"
                />
                
                {/* Cevap için medya alanları */}
                <div className="grid grid-cols-1 gap-2 mt-1">
                  {answerImageUrl && (
                    <div className="flex items-center gap-2 border p-2 rounded">
                      <div className="flex-shrink-0 text-blue-500">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                      </div>
                      <Input
                        value={answerImageUrl}
                        onChange={(e) => setAnswerImageUrl(e.target.value)}
                        placeholder="Resim URL'si"
                        className="flex-grow h-8 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setAnswerImageUrl("");
                          if (!questionImageUrl && !questionLink && !answerLink) setHasMedia(false);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                    </div>
                  )}
                  
                  {answerLink && (
                    <div className="flex items-center gap-2 border p-2 rounded">
                      <div className="flex-shrink-0 text-blue-500">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                      </div>
                      <Input
                        value={answerLink}
                        onChange={(e) => setAnswerLink(e.target.value)}
                        placeholder="Bağlantı URL'si"
                        className="flex-grow h-8 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setAnswerLink("");
                          if (!questionImageUrl && !questionLink && !answerImageUrl) setHasMedia(false);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="share-publicly" 
                  checked={isPublic}
                  onCheckedChange={(checked) => setIsPublic(checked as boolean)}
                />
                <Label htmlFor="share-publicly">Bu kartı herkesle paylaş</Label>
              </div>
            </div>
          </form>
        )}
        </div>
        
        <DialogFooter className="gap-2 flex-shrink-0 mt-4">
          <Button 
            type="button" 
            variant="secondary" 
            onClick={handlePreview}
          >
            Önizle
          </Button>
          <DialogClose asChild>
            <Button variant="outline" type="button" onClick={handleDialogClose.bind(null, false)}>İptal</Button>
          </DialogClose>
          <Button 
            type="submit" 
            disabled={createFlashcardMutation.isPending}
            onClick={handleSubmit}
          >
            {createFlashcardMutation.isPending 
              ? "Kaydediliyor..." 
              : (flashcard ? "Güncelle" : "Oluştur")}
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Başarı Animasyonu */}
      {showSuccessAnimation && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/20 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-2xl border max-w-sm w-full mx-4 animate-in fade-in-0 zoom-in-95 duration-300">
            <div className="flex flex-col items-center text-center space-y-4">
              {/* Başarı İkonu */}
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center animate-pulse">
                <svg 
                  className="w-8 h-8 text-green-600 dark:text-green-400 animate-bounce" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M5 13l4 4L19 7" 
                  />
                </svg>
              </div>
              
              {/* Başarı Mesajı */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Kart Başarıyla Oluşturuldu!
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Yeni kartınız çalışmaya hazır
                </p>
              </div>
              
              {/* İlerleme Çubuğu */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                <div 
                  className="bg-green-600 h-1 rounded-full transition-all duration-[3000ms] ease-out"
                  style={{
                    width: showSuccessAnimation ? '100%' : '0%'
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
