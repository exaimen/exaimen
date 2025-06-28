import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface WebSocketContextType {
  isConnected: boolean;
  lastMessage: any | null;
  sendMessage: (data: any) => void;
  forceRefresh: () => void;
  addListener: (event: string, handler: (data: any) => void) => void;
  removeListener: (event: string, handler: (data: any) => void) => void;
}

const WebSocketContext = createContext<WebSocketContextType>({
  isConnected: false,
  lastMessage: null,
  sendMessage: () => {},
  forceRefresh: () => {},
  addListener: () => {},
  removeListener: () => {}
});

export function useWebSocket() {
  return useContext(WebSocketContext);
}

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(true); 
  const [lastMessage, setLastMessage] = useState<any | null>(null);
  const queryClient = useQueryClient();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Event listeners map
  const listenersRef = useRef<Map<string, Set<(data: any) => void>>>(new Map());

  const addListener = useCallback((event: string, handler: (data: any) => void) => {
    if (!listenersRef.current.has(event)) {
      listenersRef.current.set(event, new Set());
    }
    listenersRef.current.get(event)?.add(handler);
  }, []);

  const removeListener = useCallback((event: string, handler: (data: any) => void) => {
    listenersRef.current.get(event)?.delete(handler);
  }, []);

  // Dispatch events to listeners
  const dispatchEvent = useCallback((eventType: string, data: any) => {
    const listeners = listenersRef.current.get(eventType);
    if (listeners) {
      listeners.forEach(handler => handler(data));
    }
  }, []);

  // WebSocket mesajını dinleyecek handler
  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const message = JSON.parse(event.data);
      
      console.log('🔄 WebSocket mesajı alındı:', message);
      
      // Dispatch to specific event listeners first
      dispatchEvent(message.type, message);
      
      // Mesaj tipine göre işlem yap
      if (message.type === 'flashcard_created') {
        console.log('🆕 WebSocket flashcard_created mesajı alındı:', message.payload);
        
        // Anında refresh YOK - sadece formdaki topic view'da güncel kartları göster
        
        // New flashcard created
        // İLK mesajda direkt cache'e ekle (ANINDA görünme)
        if (!message.isFinalSync) {
          // Yeni kartı direkt cache'e ekle
          queryClient.getQueryCache().getAll().forEach((query) => {
            if (query.queryKey[0] && typeof query.queryKey[0] === 'string' && 
                query.queryKey[0].includes('/api/flashcards') && 
                query.queryKey[0].includes(`topicId=${message.payload.topicId}`)) {
              queryClient.setQueryData(query.queryKey, (oldData: any) => {
                if (!oldData || !Array.isArray(oldData)) return oldData;
                // Aynı ID varsa ekleme
                if (oldData.find((card: any) => card.id === message.payload.id)) return oldData;
                // Yeni kartı başa ekle
                return [message.payload, ...oldData];
              });
            }
          });
        }
        
        // FLASHCARD CACHE UPDATE - Yeni kartı ana flashcards cache'ine ekle
        queryClient.setQueryData(['/api/flashcards'], (oldData: any) => {
          if (!oldData || !Array.isArray(oldData)) return oldData;
          // Aynı ID varsa ekleme
          if (oldData.find((card: any) => card.id === message.payload.id)) return oldData;
          // Yeni kartı başa ekle
          console.log(`🆕 ANA CACHE'E YENİ KART EKLENDİ: ${message.payload.id} - ${message.payload.question}`);
          return [message.payload, ...oldData];
        });
        
        // TOPIC COUNTS UPDATE - Yeni kart eklendiğinde konu sayısını artır
        const event = new CustomEvent('flashcardCreated', {
          detail: { 
            topicId: message.payload.topicId, 
            cardId: message.payload.id,
            isNewCard: true
          }
        });
        window.dispatchEvent(event);
        
        // Stats'ları da yenile
        queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      } else if (message.type === 'flashcards' && message.action === 'create') {
        // Bulk flashcards created (AI kartları)
        console.log('🤖 AI kartları oluşturuldu, cache yenileniyor...');
        
        // Tüm flashcard cache'lerini yenile (mobil uyumluluk için güçlendirildi)
        queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
        queryClient.invalidateQueries({ queryKey: ['/api/topics-with-counts'] });
        queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
        
        // Mobil cache sorunları için zorla yenileme (AI kartlar için)
        setTimeout(() => {
          queryClient.resetQueries({ queryKey: ['/api/flashcards'] });
          queryClient.resetQueries({ queryKey: ['/api/topics-with-counts'] });
          queryClient.refetchQueries({ queryKey: ['/api/flashcards'] });
          queryClient.refetchQueries({ queryKey: ['/api/topics-with-counts'] });
          
          // Özel broadcast event gönder
          const event = new CustomEvent('forceAICardRefresh', {
            detail: { isFinalSync: message.isFinalSync, timestamp: new Date().toISOString() }
          });
          window.dispatchEvent(event);
        }, 300);
        
        // Konu sayısını güncellemek için event gönder
        const event = new CustomEvent('flashcardsCreated', {
          detail: { 
            topicId: message.payload?.topicId,
            count: message.payload?.count || 1,
            isAIGenerated: true
          }
        });
        window.dispatchEvent(event);
      } else if (message.type === 'shared_topic_created') {
        console.log('🔥 YENİ KONU PAYLAŞIMI OLUŞTURULDU!', message.payload);
        
        // Anında cache invalidate et (mobil uyumluluk için güçlendirildi)
        queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
        queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
        queryClient.invalidateQueries({ queryKey: ['/api/my-shared-topics'] });
        
        // Mobil cache sorunları için ekstra temizlik (shared topics)
        queryClient.resetQueries({ queryKey: ['/api/shared-topics'] });
        queryClient.resetQueries({ queryKey: ['/api/posts'] });
        
        // Shared topics için özel broadcast event
        setTimeout(() => {
          queryClient.clear(); // Tüm cache'i temizle (mobil sorunları için)
          queryClient.refetchQueries({ queryKey: ['/api/shared-topics'] });
          queryClient.refetchQueries({ queryKey: ['/api/posts'] });
          
          const event = new CustomEvent('forceSharedTopicsRefresh', {
            detail: { timestamp: new Date().toISOString() }
          });
          window.dispatchEvent(event);
        }, 500);
        
        // Güçlü refetch - 3 kez deneme sistemi + anında UI güncelleme
        const forceRefetch = async () => {
          // Anında bir kez invalidate et
          queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
          
          for (let i = 0; i < 3; i++) {
            console.log(`🔄 SHARED TOPICS FORCE REFETCH - Deneme ${i + 1}/3`);
            await queryClient.refetchQueries({ 
              queryKey: ['/api/shared-topics'],
              exact: true,
              type: 'active'
            });
            await queryClient.refetchQueries({ 
              queryKey: ['/api/posts'],
              exact: true,
              type: 'active'
            });
            await new Promise(resolve => setTimeout(resolve, 300));
          }
          
          // Global shared topic event gönder
          const event = new CustomEvent('sharedTopicUpdated', { 
            detail: { action: 'created', payload: message.payload } 
          });
          window.dispatchEvent(event);
        };
        forceRefetch();
      } else if (message.type === 'shared_topic_deleted') {
        console.log('Konu paylaşımı silindi!', message.payload);
        
        // Shared topics cache'ini anında güncelle
        queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
        queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
        queryClient.invalidateQueries({ queryKey: ['/api/my-shared-topics'] });
        
        // Sayfada anında kaybolması için force refresh
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey: ['/api/shared-topics'] });
          queryClient.refetchQueries({ queryKey: ['/api/posts'] });
          queryClient.refetchQueries({ queryKey: ['/api/my-shared-topics'] });
        }, 100);
      } else if (message.type === 'shared_topic_updated') {
        console.log('Konu paylaşımı güncellendi!', message.payload);
        
        // Shared topics cache'ini anında güncelle
        queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
        queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
        queryClient.invalidateQueries({ queryKey: ['/api/my-shared-topics'] });
        
        // Güncellemelerin anında görünmesi için force refresh
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey: ['/api/shared-topics'] });
          queryClient.refetchQueries({ queryKey: ['/api/posts'] });
          queryClient.refetchQueries({ queryKey: ['/api/my-shared-topics'] });
        }, 100);
      } else if (message.type === 'post_created') {
        console.log('Yeni gönderi oluşturuldu!', message.payload);
        
        // Yeni oluşturulan gönderiyi direkt olarak mevcut verilere ekleyelim
        // Böylece sayfa yenilemeden yeni gönderileri görebileceğiz
        queryClient.setQueryData(['/api/posts'], (oldData: any) => {
          // Eğer payload içinde user bilgisi yoksa, yenileme yapalım
          if (!message.payload.user) {
            console.log('Gönderi payload içinde user bilgisi yok, sadece sorgular yenileniyor');
            // Sorgular yenilenecek
            setTimeout(() => {
              queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            }, 100);
            return oldData;
          }
          
          // Yeni gönderiyi başa ekle (en yeni gönderi en üstte olmalı)
          if (Array.isArray(oldData)) {
            // Gönderi zaten varsa ekleme (aynı ID'ye sahip)
            const postExists = oldData.some((post: any) => post.id === message.payload.id);
            if (postExists) {
              console.log('Bu gönderi zaten listede mevcut, ekleme yapılmadı');
              return oldData;
            }
            
            console.log('Gönderi başarıyla mevcut verilere eklendi!');
            return [message.payload, ...oldData];
          }
          
          return oldData;
        });
      }
      else if (message.type === 'post_updated' || message.type === 'post_deleted') {
        console.log('Gönderi güncellendi veya silindi, postları yeniliyorum!', message.type);
        // Gönderi verileri değişti, postları yenile
        queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      }
      else if (message.type === 'content_liked' || message.type === 'content_unliked') {
        console.log('Beğeni olayı gerçekleşti:', message.payload);
        // Beğeni olayı, ilgili içeriğin beğeni durumunu yenile
        const { contentType, contentId } = message.payload;
        
        // İlgili içeriğe ait like durumunu yenile
        queryClient.invalidateQueries({ 
          queryKey: [`/api/is-liked`, { contentType, contentId }] 
        });
        
        // Tüm gönderileri de yenile
        queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      }
      else if (message.type === 'user_updated') {
        console.log('Kullanıcı bilgileri güncellendi:', message.payload);
        
        // Kullanıcı verilerini yenile
        queryClient.invalidateQueries({ 
          queryKey: [`/api/users/${message.payload.id}`] 
        });
        
        // Kullanıcının kendisine ait bilgilerse /api/user endpoint'ini de yenile
        queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      }
      else if (message.type === 'notification_received') {
        console.log('Gerçek zamanlı bildirim alındı:', message.payload);
        
        // Bildirimler cache'ini güncelle
        queryClient.invalidateQueries({ 
          queryKey: [`/api/notifications/${message.payload.userId}`] 
        });
        
        // Browser notification göster (eğer izin varsa)
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Yeni Bildirim', {
            body: message.payload.message,
            icon: '/favicon.ico'
          });
        }
      }
      else if (message.type === 'topic_created') {
        console.log('Yeni konu oluşturuldu, anında UI güncelleniyor!', message.payload);
        
        // Tüm topic cache'lerini güncelle - userId bağımsız
        queryClient.getQueryCache().findAll().forEach((query) => {
          if (query.queryKey[0] === '/api/topics-with-counts') {
            queryClient.setQueryData(query.queryKey, (oldData: any) => {
              if (Array.isArray(oldData)) {
                // Topic zaten varsa ekleme
                if (oldData.find((topic: any) => topic.id === message.payload.id)) return oldData;
                // Yeni topic'i başa ekle
                const newTopic = { 
                  ...message.payload, 
                  todayCardCount: 0, 
                  totalCardCount: 0 
                };
                return [newTopic, ...oldData];
              }
              return [{ ...message.payload, todayCardCount: 0, totalCardCount: 0 }];
            });
          }
        });
        
        // Custom event gönder ki component kendini yenilesin
        window.dispatchEvent(new CustomEvent('topicCreated', {
          detail: message.payload
        }));
        
        // Force refetch all topic queries
        queryClient.getQueryCache().findAll().forEach((query) => {
          if (query.queryKey[0] === '/api/topics-with-counts') {
            queryClient.refetchQueries({ queryKey: query.queryKey });
          }
        });
        
        // Tüm topics query'lerini de güncelle
        queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
        
      } else if (message.type === 'topic_deleted') {
        console.log('Konu silindi, anında UI güncelleniyor!', message.payload);
        
        // Tüm topic cache'lerini güncelle - userId bağımsız
        queryClient.getQueryCache().findAll().forEach((query) => {
          if (query.queryKey[0] === '/api/topics-with-counts') {
            queryClient.setQueryData(query.queryKey, (oldData: any) => {
              if (Array.isArray(oldData)) {
                return oldData.filter((topic: any) => topic.id !== message.payload.id);
              }
              return oldData;
            });
          }
        });
        
        // Custom event gönder ki component kendini yenilesin
        window.dispatchEvent(new CustomEvent('topicDeleted', {
          detail: message.payload
        }));
        
        // Force refetch all topic queries
        queryClient.getQueryCache().findAll().forEach((query) => {
          if (query.queryKey[0] === '/api/topics-with-counts') {
            queryClient.refetchQueries({ queryKey: query.queryKey });
          }
        });
        
        // Tüm topics query'lerini de güncelle
        queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
      } else if (message.type === 'flashcard_created') {
        // New flashcard created - force complete cache refresh
        console.log('🆕 Yeni flashcard oluşturuldu, tüm cache temizleniyor', message.payload);
        
        // Tüm flashcard cache'ini temizle ve yeniden yükle
        queryClient.removeQueries({ queryKey: ["/api/flashcards"] });
        queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
        
        // Ana sayfadaki kartların görünmesi için global refresh
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey: ["/api/flashcards"] });
        }, 100);
        
        
      } else if (message.type === 'flashcard_reviewed') {
        // Flashcard reviewed - check if card is now completed
        const { flashcard } = message.payload;
        console.log('🔄 Flashcard reviewed, checking completion status', flashcard);
        
        // Check if card is now completed based on spaced repetition rules
        const hardCount = flashcard.hardCount || 0;
        const mediumCount = flashcard.mediumCount || 0;
        const easyCount = flashcard.easyCount || 0;
        const totalHardMedium = hardCount + mediumCount;
        
        let isCompleted = false;
        
        // Apply same completion rules as backend
        if (totalHardMedium === 0 && easyCount >= 1) {
          isCompleted = true;
        } else if (totalHardMedium >= 1 && totalHardMedium <= 2 && easyCount >= 1) {
          isCompleted = true;
        } else if (totalHardMedium >= 3 && easyCount >= 2) {
          isCompleted = true;
        }
        
        if (isCompleted) {
          console.log(`🎯 Card ${flashcard.id} completed! Updating topic ${flashcard.topicId} count`);
          
          // Find and trigger local topic count update in MyFlashcards
          const event = new CustomEvent('cardCompleted', {
            detail: { topicId: flashcard.topicId, cardId: flashcard.id }
          });
          window.dispatchEvent(event);
        }
        
        // Background cache refresh
        queryClient.removeQueries({ queryKey: ["/api/topics-with-counts"] });
        queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
        queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
        queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
      } 
      
      setLastMessage(message);
      
      // Herhangi bir mesaj geldiğinde yapılacak ortak işlemler
      forceRefresh();
    } catch (error) {
      console.error('WebSocket mesajı işlenirken hata:', error);
    }
  }, [queryClient]);

  // WebSocket bağlantısını başlat
  const connectWebSocket = useCallback(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      return; // Halihazırda açık bir bağlantı varsa yeni bağlantı kurmayalım
    }
    
    try {
      // In Replit/development environment, use the same host as current page
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      let wsUrl: string;
      
      // Validate port before constructing URL
      const port = window.location.port;
      if (port && port !== 'undefined' && !isNaN(Number(port))) {
        // Development environment with valid explicit port
        wsUrl = `${protocol}//${window.location.hostname}:${port}/ws`;
      } else {
        // Production environment or default ports
        wsUrl = `${protocol}//${window.location.host}/ws`;
      }
      
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;
      
      socket.onopen = () => {
        console.log('WebSocket bağlantısı kuruldu');
        setIsConnected(true);
        
        // Bağlantı başarılı olunca son verileri alalım
        forceRefresh();
        
        // Reset reconnect timeout
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };
      
      socket.onmessage = handleMessage;
      
      socket.onclose = (event) => {
        console.log('WebSocket bağlantısı kapandı:', event);
        setIsConnected(false);
        
        // Daha hızlı yeniden bağlanma stratejisi (500ms)
        if (!reconnectTimeoutRef.current) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('WebSocket bağlantısı yeniden kuruluyor...');
            connectWebSocket();
          }, 500); // 3000ms -> 500ms
        }
      };
      
      socket.onerror = (error) => {
        console.error('WebSocket bağlantı hatası:', error);
        setIsConnected(false);
        
        // Hata durumlarında bile verilerimizi güncel tutalım
        forceRefresh(); 
      };
    } catch (error) {
      console.error('WebSocket bağlantısı kurulurken hata:', error);
      setIsConnected(false);
    }
  }, [handleMessage]);

  // Function to refresh data (optimized)
  const forceRefresh = useCallback(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    // Only refresh flashcard data when needed
    queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
  }, [queryClient]);

  // Function to send a message to the WebSocket server
  const sendMessage = useCallback((data: any) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket bağlantısı açık değil, ancak yine de veri yenileniyor');
      forceRefresh();
    }
  }, [forceRefresh]);

  // Cleanup timeouts when component unmounts
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      // Mevcut WebSocket bağlantısını kapat
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  // Başlangıçta WebSocket bağlantısı kur
  useEffect(() => {
    connectWebSocket();
    
    // Only reconnect WebSocket if needed, no automatic polling
    const intervalId = setInterval(() => {
      // WebSocket bağlantısı kesilirse yeniden bağlan
      if (socketRef.current?.readyState !== WebSocket.OPEN) {
        connectWebSocket();
      }
    }, 30000); // Check connection every 30 seconds instead of data refresh
    
    // Sayfa yeniden yüklendiğinde veya odağa geldiğinde de yeniden bağlanmaya çalış
    const handleFocus = () => {
      if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
        connectWebSocket();
      }
    };
    
    window.addEventListener("focus", handleFocus);
    window.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        handleFocus();
      }
    });
    
    return () => {
      clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("visibilitychange", handleFocus);
    };
  }, [connectWebSocket, queryClient]);



  const value = {
    isConnected,
    lastMessage,
    sendMessage,
    forceRefresh,
    addListener,
    removeListener
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}