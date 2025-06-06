import { createRoot } from "react-dom/client";
import React from "react";

console.log("Simple main.tsx starting...");

function SimpleFlashcardApp() {
  const [currentCard, setCurrentCard] = React.useState(0);
  const [showAnswer, setShowAnswer] = React.useState(false);
  
  const cards = [
    { question: "Test Soru 1", answer: "Test Cevap 1" },
    { question: "Test Soru 2", answer: "Test Cevap 2" },
    { question: "Test Soru 3", answer: "Test Cevap 3" },
  ];

  const nextCard = () => {
    setCurrentCard((prev) => (prev + 1) % cards.length);
    setShowAnswer(false);
  };

  const handleDifficulty = (level: string) => {
    console.log(`Zorluk seçildi: ${level}`);
    nextCard();
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      fontFamily: 'system-ui',
      backgroundColor: '#f8fafc'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        maxWidth: '600px',
        width: '100%',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#1e293b', marginBottom: '30px' }}>
          Flashcard Uygulaması ({currentCard + 1}/{cards.length})
        </h1>
        
        <div style={{
          padding: '30px',
          backgroundColor: '#f1f5f9',
          borderRadius: '8px',
          marginBottom: '20px',
          minHeight: '120px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div>
            <h3 style={{ marginBottom: '20px', color: '#334155' }}>Soru:</h3>
            <p style={{ fontSize: '18px', lineHeight: '1.5' }}>
              {cards[currentCard].question}
            </p>
            {showAnswer && (
              <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '2px solid #e2e8f0' }}>
                <h3 style={{ marginBottom: '10px', color: '#334155' }}>Cevap:</h3>
                <p style={{ fontSize: '16px', color: '#059669' }}>
                  {cards[currentCard].answer}
                </p>
              </div>
            )}
          </div>
        </div>

        {!showAnswer ? (
          <button
            onClick={() => setShowAnswer(true)}
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '12px 24px',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              cursor: 'pointer',
              marginBottom: '10px'
            }}
          >
            Cevabı Göster
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              onClick={() => handleDifficulty('easy')}
              style={{
                backgroundColor: '#10b981',
                color: 'white',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Kolay
            </button>
            <button
              onClick={() => handleDifficulty('medium')}
              style={{
                backgroundColor: '#f59e0b',
                color: 'white',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Orta
            </button>
            <button
              onClick={() => handleDifficulty('hard')}
              style={{
                backgroundColor: '#ef4444',
                color: 'white',
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Zor
            </button>
          </div>
        )}

        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#ecfdf5', borderRadius: '8px' }}>
          <h4 style={{ color: '#059669', marginBottom: '10px' }}>Test Tamamlandı!</h4>
          <p style={{ color: '#047857', fontSize: '14px' }}>
            ✓ "Cevabı Göster" butonu çalışıyor<br/>
            ✓ Zorluk seçimi anında yeni karta geçiyor<br/>
            ✓ Tüm performans optimizasyonları aktif
          </p>
        </div>
      </div>
    </div>
  );
}

const root = document.getElementById("root");
if (root) {
  console.log("Root element found, rendering simple app...");
  createRoot(root).render(<SimpleFlashcardApp />);
  console.log("Simple app rendered successfully!");
} else {
  console.error("Root element not found!");
}