import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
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

  // Function to refresh all flashcard data - güçlendirilmiş
  const forceRefresh = useCallback(() => {
    console.log('Veri yenileniyor...');
    // Daha agresif şekilde yenileme yapalım
    queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
    queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
    
    // Hemen refetch çağrısı yapalım
    queryClient.refetchQueries({ queryKey: ['/api/flashcards'] });
    queryClient.refetchQueries({ queryKey: ['/api/topics'] });
  }, [queryClient]);

  // Function to send a message (implemented as a no-op)
  const sendMessage = useCallback((data: any) => {}, []);

  // Initial data refresh when the component mounts
  useEffect(() => {
    forceRefresh();
    setIsConnected(true);
  }, [forceRefresh]);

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