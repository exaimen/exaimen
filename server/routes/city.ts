import { Request, Response } from "express";
import { db } from "../db";
import { eq } from "drizzle-orm";
import { city } from "@shared/schema";

// Şehir verilerini getir
export async function getCityData(req: Request, res: Response) {
  try {
    // Kullanıcı kimliğini al (kimlik doğrulama sisteminden)
    const userId = req.user?.id || parseInt(req.query.userId as string);
    
    if (!userId) {
      return res.status(401).json({ message: "Kullanıcı kimliği gerekli" });
    }
    
    // Kullanıcının şehir verilerini getir
    const cityData = await db.query.city.findFirst({
      where: eq(city.userId, userId)
    });
    
    if (!cityData) {
      // Kullanıcının şehir verisi yoksa, yeni bir tane oluştur
      const defaultCity = {
        userId,
        grid: JSON.stringify(Array(20).fill(null).map(() => Array(20).fill(null))),
        coins: 1000,
        xp: 0,
        era: 'primitive'
      };
      
      // Veritabanına ekle
      const [newCity] = await db.insert(city).values(defaultCity).returning();
      
      // Veriyi JSON formatında dön
      return res.json({
        ...newCity,
        grid: JSON.parse(newCity.grid)
      });
    }
    
    // Grid verisini JSON olarak dön
    return res.json({
      ...cityData,
      grid: JSON.parse(cityData.grid)
    });
  } catch (error) {
    console.error("Şehir verileri alınırken hata:", error);
    return res.status(500).json({ message: "Şehir verileri alınırken bir hata oluştu" });
  }
}

// Şehir verilerini güncelle/kaydet
export async function updateCityData(req: Request, res: Response) {
  try {
    // Kullanıcı kimliğini al
    const userId = req.user?.id || parseInt(req.query.userId as string);
    
    if (!userId) {
      return res.status(401).json({ message: "Kullanıcı kimliği gerekli" });
    }
    
    const { grid, coins, xp, era } = req.body;
    
    if (!grid || coins === undefined || xp === undefined) {
      return res.status(400).json({ message: "Geçersiz veriler" });
    }
    
    // Kullanıcının şehir verisini kontrol et
    const existingCity = await db.query.city.findFirst({
      where: eq(city.userId, userId)
    });
    
    if (existingCity) {
      // Mevcut veriyi güncelle
      const [updatedCity] = await db
        .update(city)
        .set({
          grid: JSON.stringify(grid),
          coins,
          xp,
          era: era || existingCity.era,
          updatedAt: new Date()
        })
        .where(eq(city.userId, userId))
        .returning();
      
      return res.json({
        ...updatedCity,
        grid: JSON.parse(updatedCity.grid)
      });
    } else {
      // Yeni bir kayıt oluştur
      const [newCity] = await db
        .insert(city)
        .values({
          userId,
          grid: JSON.stringify(grid),
          coins,
          xp,
          era: era || 'primitive'
        })
        .returning();
      
      return res.json({
        ...newCity,
        grid: JSON.parse(newCity.grid)
      });
    }
  } catch (error) {
    console.error("Şehir verileri güncellenirken hata:", error);
    return res.status(500).json({ message: "Şehir verileri güncellenirken bir hata oluştu" });
  }
}