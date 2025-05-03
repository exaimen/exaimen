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
  const [isConnected, setIsConnected] = useState(true); // Always connected in polling mode
  const [lastMessage, setLastMessage] = useState<any | null>(null);
  const queryClient = useQueryClient();

  // Function to refresh all flashcard data
  const forceRefresh = useCallback(() => {
    console.log('Polling: Refreshing flashcard and topic data...');
    queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
    queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
  }, [queryClient]);

  // Function to send a message (no-op in polling mode)
  const sendMessage = useCallback((data: any) => {
    console.log('Message sending disabled in polling mode:', data);
  }, []);

  // Create and manage WebSocket connection
  useEffect(() => {
    let reconnectTimer: NodeJS.Timeout;
    
    // Simplified approach: instead of WebSocket, use polling
    const pollForChanges = () => {
      console.log("Polling for changes...");
      forceRefresh();
    };
    
    // Poll for changes every 5 seconds
    const pollInterval = setInterval(pollForChanges, 5000);
    
    // Also do an immediate refresh
    forceRefresh();
    
    // Set fake connection state for UI
    setIsConnected(true);
    
    // Cleanup on unmount
    return () => {
      clearInterval(pollInterval);
      clearTimeout(reconnectTimer);
    };
  }, [forceRefresh]);

  // No need for ping in polling approach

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