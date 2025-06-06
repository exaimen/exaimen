import { useState, useEffect } from "react";
import { useWebSocket } from "@/context/WebSocketContext";

// Test component to validate DOM manipulation approach
export default function TestDOMManipulation() {
  const { lastMessage } = useWebSocket();
  const [testCount, setTestCount] = useState(5);

  // Working lastMessage handler with immediate DOM manipulation
  useEffect(() => {
    if (lastMessage) {
      // Handle flashcard reviewed
      if (lastMessage.type === 'flashcard_reviewed') {
        const { flashcard } = lastMessage.payload;
        
        console.log(`🎯 DIRECT DOM TEST: Immediately updating topic ${flashcard.topicId} count`);
        const topicElement = document.getElementById(`topic-count-${flashcard.topicId}`);
        if (topicElement) {
          const currentCount = parseInt(topicElement.textContent || '0');
          const newCount = Math.max(0, currentCount - 1); // Decrease by 1 after review
          topicElement.textContent = newCount.toString();
          console.log(`✅ DIRECT DOM UPDATE SUCCESS: Topic ${flashcard.topicId} changed from ${currentCount} to ${newCount}`);
        } else {
          console.log(`❌ DIRECT DOM: Element topic-count-${flashcard.topicId} not found`);
        }
      }
    }
  }, [lastMessage]);

  const simulateReview = () => {
    // Simulate direct DOM update
    const topicElement = document.getElementById(`topic-count-test`);
    if (topicElement) {
      const currentCount = parseInt(topicElement.textContent || '0');
      const newCount = Math.max(0, currentCount - 1);
      topicElement.textContent = newCount.toString();
      setTestCount(newCount);
      console.log(`✅ TEST DOM UPDATE: Changed from ${currentCount} to ${newCount}`);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">DOM Manipulation Test</h1>
      
      <div className="mb-4">
        <span>Test Topic Active Count: </span>
        <span id="topic-count-test" className="font-bold text-blue-600">{testCount}</span>
      </div>
      
      <button 
        onClick={simulateReview}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Simulate Card Review (Direct DOM Update)
      </button>
      
      <div className="mt-4 text-sm text-gray-600">
        <p>This tests immediate DOM manipulation without waiting for React re-renders.</p>
        <p>Check console for DOM update logs.</p>
      </div>
    </div>
  );
}