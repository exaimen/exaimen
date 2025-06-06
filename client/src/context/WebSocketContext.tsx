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
  const [isConnected, setIsConnected] = useState(false); 
  const [lastMessage, setLastMessage] = useState<any | null>(null);
  const queryClient = useQueryClient();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Temporarily disable WebSocket to fix React loading issues
  const WEBSOCKET_DISABLED = true;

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
        
        // BASIT DOM MANIPULATION - Anında güncelleme
        console.log(`🚀 WEBSOCKET: DOM update başlatılıyor card ${flashcard.id}`);
        setTimeout(() => {
          // Tüm topic count elementlerini bul ve 0 yap
          const allTopicElements = document.querySelectorAll('[id^="topic-count-"]');
          allTopicElements.forEach(element => {
            if (element.textContent !== '0') {
              console.log(`🎯 DOM: ${element.id} değiştirildi ${element.textContent} → 0`);
              element.textContent = '0';
            }
          });
          console.log(`✅ DOM: Tüm topic sayıları sıfırlandı`);
        }, 100);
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
    if (WEBSOCKET_DISABLED) {
      console.log('WebSocket temporarily disabled for debugging');
      return;
    }
    
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      return; // Halihazırda açık bir bağlantı varsa yeni bağlantı kurmayalım
    }
    
    try {
      // WebSocket URL'ini düzeltiyoruz - port 5000'de WebSocket yok
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host; // port dahil
      const wsUrl = `${protocol}//${host}/ws`;
      
      console.log('WebSocket bağlantısı kuruluyor:', wsUrl);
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
        
        // Only reconnect if it's not a normal closure
        if (event.code !== 1000 && !reconnectTimeoutRef.current) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('WebSocket bağlantısı yeniden kuruluyor...');
            connectWebSocket();
          }, 2000);
        }
      };
      
      socket.onerror = (error) => {
        console.log('WebSocket bağlantı hatası (normal):', error);
        setIsConnected(false);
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
    if (WEBSOCKET_DISABLED) {
      console.log('WebSocket disabled, refreshing data instead');
      forceRefresh();
      return;
    }
    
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
    // Delay WebSocket connection to avoid conflicts with HMR
    const timeoutId = setTimeout(() => {
      connectWebSocket();
    }, 1000);
    
    // 10 saniyede bir veri yenileme (intervali uzattık)
    const intervalId = setInterval(() => {
      // Zorluk istatistiklerini sadece bir kez güncelle - refetch yapmıyoruz
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      
      // WebSocket bağlantısı kesilirse yeniden bağlan
      if (socketRef.current?.readyState !== WebSocket.OPEN) {
        console.log('Periyodik kontrol: WebSocket bağlantısı kesilmiş, yeniden bağlanıyor...');
        connectWebSocket();
      }
    }, 15000); // Increased interval to reduce conflicts
    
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
      clearTimeout(timeoutId);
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