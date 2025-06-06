import { createRoot } from "react-dom/client";
import React from "react";

console.log("🚀 Starting React app initialization...");

// Simple test component first
function SimpleApp() {
  console.log("SimpleApp component rendering");
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      fontFamily: 'system-ui',
      backgroundColor: '#f0f0f0'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ color: '#22c55e', marginBottom: '16px' }}>✅ React App Working!</h1>
        <p>Basic React rendering test successful</p>
        <button 
          onClick={() => {
            console.log("Button clicked - loading full app...");
            window.location.href = "/full-app";
          }}
          style={{
            background: '#3b82f6',
            color: 'white',
            padding: '8px 16px',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            marginTop: '16px'
          }}
        >
          Load Full App
        </button>
      </div>
    </div>
  );
}

const root = document.getElementById("root");
if (!root) {
  console.error("❌ Root element not found!");
  throw new Error("Root element not found");
}

console.log("✅ Root element found, creating React root...");

try {
  const reactRoot = createRoot(root);
  console.log("✅ React root created, rendering SimpleApp...");
  
  reactRoot.render(<SimpleApp />);
  console.log("✅ SimpleApp rendered successfully!");
  
} catch (error) {
  console.error("❌ Failed to render React app:", error);
  
  root.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: system-ui; background: #fee2e2;">
      <div style="text-align: center; padding: 32px; background: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h1 style="color: #ef4444; margin-bottom: 16px;">❌ React Initialization Failed</h1>
        <p style="margin-bottom: 16px; color: #666;">Error: ${error}</p>
        <button onclick="window.location.reload()" style="background: #ef4444; color: white; padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;">
          Reload Page
        </button>
      </div>
    </div>
  `;
}
