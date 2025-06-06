import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface WebSocketContextType {
  isConnected: boolean;
  lastMessage: any | null;
  sendMessage: (data: any) => void;
  forceRefresh: () => void;
}

const WebSocketContext = createContext<WebSocketContextType>({
  isConnected: false,
  lastMessage: null,
  sendMessage: () => {},
  forceRefresh: () => {}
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

  // WebSocket mesajını dinleyecek handler
  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const message = JSON.parse(event.data);
      console.log('WebSocket mesaj alındı:', message);
      
      // Mesaj tipine göre işlem yap
      if (message.type === 'flashcard_created') {
        console.log('Yeni kart oluşturuldu!', message.payload);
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
        // Stats'ları da yenile
        queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      } else if (message.type === 'flashcards' && message.action === 'create') {
        console.log('Toplu kartlar oluşturuldu!', message.data);
        // Kart cache'ini yenile
        queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
        queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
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
      else if (message.type === 'topic_deleted') {
        console.log('Konu silindi, hemen yenile!', message.payload);
        
        // Topic silindi - UI'da hemen kaldıralım ve verilerimizi HEMEN yenileyelim
        // Önce mevcut verileri temizle
        queryClient.setQueryData(['/api/topics'], (oldData: any) => {
          if (Array.isArray(oldData)) {
            // Silinen konu ve alt konularını filtrele
            return oldData.filter(topic => 
              topic.id !== message.payload.id && 
              (!topic.parentId || topic.parentId !== message.payload.id)
            );
          }
          return oldData;
        });

        // Sonra tüm verileri hemen yenile
        queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
        queryClient.refetchQueries({ queryKey: ['/api/topics'] });
        
        // Arka arkaya birden fazla kez dene - UI güncellemesini garantiye al
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey: ['/api/topics'] });
          queryClient.refetchQueries({ queryKey: ['/api/flashcards'] });
          queryClient.refetchQueries({ queryKey: ['/api/stats/difficulty'] });
        }, 100);
        
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey: ['/api/topics'] });
        }, 300);
        
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey: ['/api/topics'] });
        }, 500);
      } else if (message.type === 'flashcard_reviewed') {
        console.log('Kart review edildi! Topic sayıları ve stats güncelleniyor...', message.payload);
        const { flashcard } = message.payload;
        
        // Stats'ları güncelle
        queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
        // Topic sayılarını da güncelle - FlashcardForm'daki gibi
        queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
        
        // Direkt refetch yap - en güvenilir yöntem
        queryClient.refetchQueries({ 
          queryKey: ['/api/topics-with-counts'],
          exact: false 
        });
        
        console.log('🔄 Topic sayıları direkt refetch ile güncelleniyor...');
        
        // IMMEDIATE DOM MANIPULATION - Asıl çalışan handler'a taşıdım
        console.log(`🚀 WEBSOCKET CONTEXT: Starting immediate DOM update for card ${flashcard.id}`);
        console.log(`🔍 WEBSOCKET DEBUG: flashcard object:`, flashcard);
        
        // Update local flashcard data immediately with WebSocket data
        queryClient.setQueryData(['/api/flashcards'], (oldData: any) => {
          if (!oldData) return oldData;
          return oldData.map((card: any) => 
            card.id === flashcard.id ? flashcard : card
          );
        });
        
        // Force immediate topic count calculation and DOM update
        setTimeout(() => {
          console.log(`🔄 WEBSOCKET: Immediate topic count calculation for card ${flashcard.id}`);
          
          // Get fresh flashcard data from cache
          const freshFlashcards = queryClient.getQueryData(['/api/flashcards']) as any[];
          const topicsWithCounts = queryClient.getQueryData(['/api/topics-with-counts']) as any[];
          
          if (freshFlashcards && topicsWithCounts && topicsWithCounts.length > 0) {
            const now = new Date();
            const counts: {[key: number]: {total: number, due: number}} = {};
            
            // Initialize all topics
            topicsWithCounts.forEach((topic: any) => {
              counts[topic.id] = { total: 0, due: 0 };
            });
            
            // Count cards per topic using fresh data
            freshFlashcards.forEach((card: any) => {
              if (counts[card.topicId] !== undefined) {
                counts[card.topicId].total++;
                
                // Check if card is active (due today)
                const isActive = card.difficulty === 'new' || 
                  (card.nextReviewDate && new Date(card.nextReviewDate) <= now);
                
                if (isActive) {
                  counts[card.topicId].due++;
                }
              }
            });
            
            console.log(`📊 WEBSOCKET: Fresh counts calculated:`, counts);
            
            // IMMEDIATE Direct DOM manipulation
            console.log(`🔧 WEBSOCKET: Direct DOM updates for ${Object.keys(counts).length} topics`);
            Object.keys(counts).forEach(topicIdStr => {
              const topicId = parseInt(topicIdStr);
              const element = document.getElementById(`topic-count-${topicId}`);
              if (element) {
                const oldValue = element.textContent;
                element.textContent = counts[topicId].due.toString();
                console.log(`🎯 WEBSOCKET DOM: topic ${topicId} değişti ${oldValue} → ${counts[topicId].due}`);
              } else {
                console.log(`❌ WEBSOCKET: Element topic-count-${topicId} DOM'da bulunamadı`);
              }
            });
            
            console.log(`✅ WEBSOCKET: Immediate DOM update tamamlandı`);
          } else {
            console.log(`⚠️ WEBSOCKET: Gerekli veriler henüz hazır değil - flashcards: ${!!freshFlashcards}, topics: ${!!topicsWithCounts}`);
          }
        }, 50);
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
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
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
        
        // Hata durumlarında bile verilerimizi güncel tutalım
        forceRefresh(); 
      };
    } catch (error) {
      console.error('WebSocket bağlantısı kurulurken hata:', error);
      setIsConnected(false);
    }
  }, [handleMessage]);

  // Function to refresh data (optimize edildi)
  const forceRefresh = useCallback(() => {
    console.log('Veriler yenileniyor...');
    
    // Mevcut timeout'u temizle
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    // Flashcard ve topic count verilerini yenile
    queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
    queryClient.refetchQueries({ queryKey: ['/api/topics-with-counts'] });
    
    // İstatistik verilerini daha az sıklıkla yenile
    if (Math.random() < 0.25) { // %25 ihtimalle diğer verileri de yenile
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
    }
    
    // Fazladan yenileme yapmıyoruz - tek bir yenileme yeterli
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
    
    // 10 saniyede bir veri yenileme (intervali uzattık)
    const intervalId = setInterval(() => {
      // Zorluk istatistiklerini sadece bir kez güncelle - refetch yapmıyoruz
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      
      // WebSocket bağlantısı kesilirse yeniden bağlan
      if (socketRef.current?.readyState !== WebSocket.OPEN) {
        console.log('Periyodik kontrol: WebSocket bağlantısı kesilmiş, yeniden bağlanıyor...');
        connectWebSocket();
      }
    }, 10000); // 5000 -> 10000 olarak değiştirildi
    
    // Sayfa yeniden yüklendiğinde veya odağa geldiğinde de yeniden bağlanmaya çalış
    const handleFocus = () => {
      if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
        console.log("Sayfa odağa geldi: WebSocket bağlantısı yenileniyor...");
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
    forceRefresh
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}