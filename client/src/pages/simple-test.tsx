import React from "react";

/**
 * Basit izometrik test sayfası
 * Otomatik yönlendirmeleri ve kimlik doğrulamayı atlar
 */
export default function SimpleTest() {
  return (
    <div className="min-h-screen p-6 bg-slate-100">
      <h1 className="text-3xl font-bold mb-6">İzometrik Görünüm Testi</h1>
      
      <div className="p-4 rounded-lg shadow-lg bg-white overflow-hidden">
        <div className="w-full h-[600px] bg-[#FFAA33] relative overflow-hidden">
          {/* Kızıl toprak zemini */}
          <svg width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
            {/* Ana zemin - kızıl toprak */}
            <rect x="0" y="0" width="800" height="600" fill="#E25822" />
            
            {/* İzometrik grid (ince çizgiler) */}
            <g stroke="#B7410E" strokeWidth="0.5" opacity="0.3">
              {Array.from({ length: 20 }, (_, i) => (
                <line key={`h-${i}`} x1="0" y1={i * 30} x2="800" y2={i * 30} />
              ))}
              
              {Array.from({ length: 26 }, (_, i) => (
                <line key={`v-${i}`} x1={i * 30} y1="0" x2={i * 30} y2="600" />
              ))}
            </g>
            
            {/* Doğal unsurlar - tepeler, vadiler, hayvan kafatasları */}
            <g>
              {/* Büyük tepe/dağ */}
              <polygon 
                points="250,150 300,125 350,150 300,175" 
                fill="#A0522D" 
                stroke="#8B4513" 
                strokeWidth="1"
              />
              
              {/* Vadi */}
              <polygon 
                points="400,250 450,225 500,250 450,275" 
                fill="#B7410E" 
                stroke="#8B4513" 
                strokeWidth="1"
              />
              
              {/* Şelale */}
              <polygon 
                points="300,300 350,275 400,300 350,325" 
                fill="#4682B4" 
                stroke="#27506B" 
                strokeWidth="1"
              />
              
              {/* Hayvan kafatası 1 */}
              <g transform="translate(150, 200)">
                <ellipse cx="50" cy="25" rx="30" ry="15" fill="#D2B48C" />
                <circle cx="35" cy="20" r="5" fill="#382218" />
                <circle cx="65" cy="20" r="5" fill="#382218" />
                <path d="M40,30 Q50,40 60,30" stroke="#382218" fill="none" strokeWidth="2" />
              </g>
              
              {/* Hayvan kafatası 2 */}
              <g transform="translate(450, 130)">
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
            
            {/* 24x25 piksel ızgarayı temsil eden noktalar */}
            <g>
              {Array.from({ length: 24 * 25 }, (_, index) => {
                const x = (index % 24) * (800 / 24);
                const y = Math.floor(index / 24) * (600 / 25);
                return (
                  <circle 
                    key={`pixel-${index}`} 
                    cx={x} 
                    cy={y} 
                    r="1" 
                    fill="#B7410E" 
                    opacity="0.7"
                  />
                );
              })}
            </g>
          </svg>
          
          {/* Bilgi yazısı */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg">
              24x25 = 600 interaktif piksel
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}