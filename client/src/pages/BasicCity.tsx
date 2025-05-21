import React, { useState, useEffect } from "react";
import MainLayout from "@/layouts/MainLayout";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Coins } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { useQuery } from "@tanstack/react-query";

export default function BasicCity() {
  const { currentUser } = useAppContext();
  const [location, navigate] = useLocation();
  
  // URL parametrelerini al
  const params = new URLSearchParams(location.split('?')[1]);
  
  // Ziyaret edilen kullanıcı kimliğini al (varsa)
  const visitUserId = params.get('userId');
  
  // Ziyaretçi/okuma modu mu?
  const readOnly = !!visitUserId && visitUserId !== currentUser?.id?.toString();
  
  // Şehir verilerini al
  const { data: cityData, isLoading } = useQuery({
    queryKey: ['/api/city', visitUserId || currentUser?.id],
    queryFn: async () => {
      try {
        const userId = visitUserId || currentUser?.id;
        const response = await fetch(`/api/city?userId=${userId}`);
        
        if (!response.ok) {
          throw new Error("Şehir verileri yüklenemedi");
        }
        
        return await response.json();
      } catch (err) {
        console.error("Şehir verileri yüklenirken hata oluştu:", err);
        return {
          grid: Array(10).fill(null).map(() => Array(10).fill(null)),
          coins: 1000,
          xp: 0,
          era: 'primitive'
        };
      }
    },
    enabled: !!(visitUserId || currentUser?.id)
  });
  
  // Yükleniyor durumu
  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center h-full">
          <p>Şehir yükleniyor...</p>
        </div>
      </MainLayout>
    );
  }
  
  // Şehir sayfası
  return (
    <MainLayout>
      <div className="container mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <Button 
            variant="outline" 
            onClick={() => navigate('/')}
            className="flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri Dön
          </Button>
          
          <div className="flex items-center space-x-2 bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
            <Coins className="h-4 w-4" />
            <span>{cityData?.coins || 0}</span>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold mb-4">{readOnly ? 'Şehir Ziyareti' : 'Şehiriniz'}</h1>
          
          <div className="grid grid-cols-10 gap-1 mb-6">
            {(cityData?.grid || Array(10).fill(null).map(() => Array(10).fill(null))).map((row, rowIndex) => (
              <div key={rowIndex} className="grid-row flex">
                {row.map((cell, colIndex) => (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className="grid-tile"
                    style={{
                      width: '30px',
                      height: '30px',
                      backgroundColor: cell ? '#DAA520' : '#a5d6a7',
                      border: '1px solid rgba(0,0,0,0.1)',
                    }}
                  >
                    {cell && (
                      <div className="flex justify-center items-center h-full text-xs font-bold">
                        {cell.level || 1}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
          
          {!readOnly && (
            <div className="flex justify-center">
              <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                Mağazayı Aç
              </Button>
            </div>
          )}
          
          {readOnly && (
            <div className="bg-blue-100 text-blue-800 p-3 rounded-lg mt-4 text-center">
              <p>Ziyaretçi modundasınız. Şehri değiştiremezsiniz.</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}