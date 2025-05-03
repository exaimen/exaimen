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
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any | null>(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const queryClient = useQueryClient();

  // Function to refresh all flashcard data
  const forceRefresh = useCallback(() => {
    console.log('Forcing refresh of flashcard data...');
    queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
    queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
  }, [queryClient]);

  // Function to send a message through the WebSocket
  const sendMessage = useCallback((data: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify(data));
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
      }
    } else {
      console.warn('WebSocket not connected, cannot send message');
    }
  }, [socket]);

  // Create and manage WebSocket connection
  useEffect(() => {
    let reconnectTimer: NodeJS.Timeout;
    
    const connectWebSocket = () => {
      try {
        // Create WebSocket connection
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws`;
        console.log(`Connecting to WebSocket at ${wsUrl}`);
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('WebSocket connected');
          setIsConnected(true);
          setReconnectAttempts(0);
          
          // Immediately refresh data upon successful connection
          forceRefresh();
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            console.log('WebSocket message received:', message);
            setLastMessage(message);

            // Handle different message types
            switch (message.type) {
              case 'connection':
                console.log('WebSocket connection confirmed:', message.message);
                break;
              case 'flashcard_created':
                console.log('New flashcard created, refreshing data...');
                queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
                break;
              case 'flashcard_updated':
              case 'flashcard_reviewed':
                console.log(`Flashcard ${message.payload.id} updated, refreshing data...`);
                queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
                if (message.payload.id) {
                  queryClient.invalidateQueries({ queryKey: [`/api/flashcards/${message.payload.id}`] });
                }
                break;
              case 'flashcard_deleted':
                console.log(`Flashcard ${message.payload?.id} deleted, refreshing data...`);
                queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
                break;
              case 'topic_created':
              case 'topic_updated':
              case 'topic_deleted':
                console.log('Topic changed, refreshing topics data...');
                queryClient.invalidateQueries({ queryKey: ['/api/topics'] });
                break;
              case 'echo':
                // Just log it
                console.log('Echo received:', message.content);
                break;
              default:
                console.log('Unknown message type:', message.type);
                break;
            }
          } catch (err) {
            console.error('Error processing WebSocket message:', err);
          }
        };

        ws.onclose = (event) => {
          console.log(`WebSocket disconnected with code ${event.code}`);
          setIsConnected(false);
          
          // Implement exponential backoff for reconnection attempts
          const nextAttempt = Math.min(30, Math.pow(2, reconnectAttempts)) * 1000;
          console.log(`Will attempt to reconnect in ${nextAttempt/1000} seconds`);
          
          clearTimeout(reconnectTimer);
          reconnectTimer = setTimeout(() => {
            setReconnectAttempts(prev => prev + 1);
            setSocket(null); // This will trigger a reconnection attempt
          }, nextAttempt);
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          // Don't call ws.close() here as it will trigger onclose which already has reconnection logic
        };

        setSocket(ws);
      } catch (error) {
        console.error('Error establishing WebSocket connection:', error);
        // Set a timer to retry
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(() => {
          setReconnectAttempts(prev => prev + 1);
          setSocket(null);
        }, 5000);
      }
    };

    if (socket === null) {
      connectWebSocket();
    }

    // Cleanup on unmount
    return () => {
      clearTimeout(reconnectTimer);
      if (socket) {
        // Use a local variable because the socket state might have changed by the time cleanup runs
        const currentSocket = socket;
        setSocket(null);
        try {
          currentSocket.close();
        } catch (err) {
          console.error('Error closing WebSocket:', err);
        }
      }
    };
  }, [socket, reconnectAttempts, forceRefresh, queryClient]);

  // Set up ping interval to keep connection alive
  useEffect(() => {
    if (!socket || !isConnected) return;

    const pingInterval = setInterval(() => {
      try {
        if (socket.readyState === WebSocket.OPEN) {
          sendMessage({ type: 'ping', timestamp: new Date().toISOString() });
        }
      } catch (error) {
        console.error('Error sending ping:', error);
      }
    }, 30000); // Send a ping every 30 seconds

    return () => clearInterval(pingInterval);
  }, [socket, isConnected, sendMessage]);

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