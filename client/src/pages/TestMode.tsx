import React from "react";
import FocusCityBuilder from "@/components/FocusCityBuilder";

/**
 * Test sayfası - doğrudan izometrik haritayı görüntülemek için
 * Tam bir sayfa yapısı olmadan sadece FocusCityBuilder bileşenini gösterir
 */
export default function TestMode() {
  // Sabit değerler kullan
  const sessionTime = 3600; // 1 saat
  const isCompleted = false;
  
  return (
    <div className="min-h-screen p-4 bg-slate-100">
      <div className="container mx-auto">
        <h1 className="text-3xl font-bold mb-4">İzometrik Test Sayfası</h1>
        
        <div className="rounded-lg overflow-hidden shadow-lg bg-white">
          <FocusCityBuilder 
            sessionTime={sessionTime}
            isCompleted={isCompleted}
          />
        </div>
      </div>
    </div>
  );
}