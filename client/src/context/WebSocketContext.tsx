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

  // Function to refresh all flashcard data - güçlendirilmiş
  const forceRefresh = useCallback(() => {
    console.log('Veri yenileniyor...');
    
    // Mevcut timeout'u temizle
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Daha agresif şekilde yenileme yapalım
    queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
    queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
    queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
    
    // Hemen refetch çağrısı yapalım
    queryClient.refetchQueries({ queryKey: ['/api/flashcards'] });
    queryClient.refetchQueries({ queryKey: ['/api/topics'] });
    queryClient.refetchQueries({ queryKey: ['/api/stats/difficulty'] });
    
    // 500 ms sonra bir kez daha yenileme yaparak güncellenme sorunlarını çözelim
    timeoutRef.current = setTimeout(() => {
      queryClient.refetchQueries({ queryKey: ['/api/flashcards'] });
      queryClient.refetchQueries({ queryKey: ['/api/topics'] });
      queryClient.refetchQueries({ queryKey: ['/api/stats/difficulty'] });
    }, 500);
  }, [queryClient]);

  // Function to send a message (implemented as a no-op)
  const sendMessage = useCallback((data: any) => {
    // Force refresh when a message is sent
    forceRefresh();
  }, [forceRefresh]);

  // Cleanup timeout when component unmounts
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Initial data refresh when the component mounts
  useEffect(() => {
    forceRefresh();
    setIsConnected(true);
    
    // Set up a periodic refresh every 5 seconds to catch any missed updates
    const intervalId = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['/api/stats/difficulty'] });
    }, 5000);
    
    return () => clearInterval(intervalId);
  }, [forceRefresh, queryClient]);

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