import React from "react";
import { Card } from "@/components/ui/card";

/**
 * Basit izometrik test sayfası
 * Tüm yönlendirme ve kimlik doğrulama sistemlerini atlayarak doğrudan izometrik görünüme odaklanır
 */
export default function IsoTestPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-100 p-4">
      <h1 className="text-2xl font-bold mb-4">İzometrik Test Sayfası</h1>
      
      <Card className="p-4 flex-grow">
        <div className="izometric-container w-full h-[600px] bg-[#FFAA33] relative overflow-hidden">
          {/* Kızıl toprak zemini */}
          <div className="absolute inset-0">
            <svg width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
              {/* Ana zemin - kızıl toprak */}
              <rect x="0" y="0" width="800" height="600" fill="#E25822" />
              
              {/* Grid (ince çizgiler) */}
              <g stroke="#B7410E" strokeWidth="0.5" opacity="0.3">
                {/* Yatay çizgiler */}
                {Array.from({ length: 20 }, (_, i) => (
                  <line key={`h-${i}`} x1="0" y1={i * 30} x2="800" y2={i * 30} />
                ))}
                
                {/* Dikey çizgiler */}
                {Array.from({ length: 26 }, (_, i) => (
                  <line key={`v-${i}`} x1={i * 30} y1="0" x2={i * 30} y2="600" />
                ))}
              </g>
              
              {/* İzometrik kutular - 24x25 = 600 piksel */}
              <g className="iso-grid">
                {/* Doğal özellikler - tepeler */}
                <polygon 
                  points="250,150 300,125 350,150 300,175" 
                  fill="#A0522D" 
                  stroke="#8B4513" 
                  strokeWidth="1"
                />
                
                {/* Doğal özellikler - vadiler */}
                <polygon 
                  points="400,250 450,225 500,250 450,275" 
                  fill="#B7410E" 
                  stroke="#8B4513" 
                  strokeWidth="1"
                />
                
                {/* Doğal özellikler - su (şelale) */}
                <polygon 
                  points="300,300 350,275 400,300 350,325" 
                  fill="#4682B4" 
                  stroke="#27506B" 
                  strokeWidth="1"
                />
                
                {/* Hayvan kafatası */}
                <g transform="translate(150, 200)">
                  <ellipse cx="50" cy="25" rx="30" ry="15" fill="#D2B48C" />
                  <circle cx="35" cy="20" r="5" fill="#382218" />
                  <circle cx="65" cy="20" r="5" fill="#382218" />
                  <path d="M40,30 Q50,40 60,30" stroke="#382218" fill="none" strokeWidth="2" />
                </g>
                
                {/* Mağara */}
                <g transform="translate(500, 350)">
                  <ellipse cx="0" cy="0" rx="25" ry="15" fill="#1C110C" />
                  <ellipse cx="0" cy="0" rx="15" ry="8" fill="#000000" />
                </g>
              </g>
            </svg>
          </div>
          
          {/* İzometrik yapılar - burada kaya, şelale, dere, mağara gibi unsurlar */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-white text-lg font-bold">
                İzometrik Dünya - 600 interaktif piksel
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}