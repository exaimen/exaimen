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

  // WebSocket mesajını dinleyecek handler
  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const message = JSON.parse(event.data);
      console.log('WebSocket mesaj alındı:', message);
      
      // Mesaj tipine göre işlem yap
      if (message.type === 'topic_deleted') {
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

  // Function to refresh all flashcard data - daha hızlı
  const forceRefresh = useCallback(() => {
    console.log('Veriler hızla yenileniyor...');
    
    // Mevcut timeout'u temizle
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Tüm önbelleği geçersiz kıl ve hemen yenile
    // Promise.all ile tüm sorguları paralel olarak çalıştır
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] }),
      queryClient.invalidateQueries({ queryKey: ['/api/topics'] }),
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] })
    ]).then(() => {
      // Paralel fetch işlemleri - 3 sorgu da aynı anda yürütülecek
      return Promise.all([
        queryClient.refetchQueries({ queryKey: ['/api/flashcards'] }),
        queryClient.refetchQueries({ queryKey: ['/api/topics'] }),
        queryClient.refetchQueries({ queryKey: ['/api/stats/difficulty'] })
      ]);
    }).catch(err => {
      console.error('Veri yenileme hatası:', err);
    });
    
    // Performans için ek bir yenileme isteği göndermeyelim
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
    
    // Beş saniyede bir veri yenileme
    const intervalId = setInterval(() => {
      // Zorluk istatistiklerini düzenli aralıklarla güncelle
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
      queryClient.refetchQueries({ queryKey: ['/api/stats/difficulty'] });
      
      // WebSocket bağlantısı kesilirse yeniden bağlan
      if (socketRef.current?.readyState !== WebSocket.OPEN) {
        console.log('Periyodik kontrol: WebSocket bağlantısı kesilmiş, yeniden bağlanıyor...');
        connectWebSocket();
      }
    }, 5000);
    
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