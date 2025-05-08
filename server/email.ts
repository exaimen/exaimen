import nodemailer from 'nodemailer';
import { randomBytes } from 'crypto';
import { storage } from './storage';

// Nodemailer transporter oluştur
let transporter: nodemailer.Transporter;

// E-posta gönderimi için güvenli bir geliştirme ortamı sağlar
async function createDevTransporter() {
  // Test ortamı için geçici bir SMTP sunucusu kullan 
  // Not: Bu gerçek e-posta göndermez, sadece test için kullanılır
  const testAccount = await nodemailer.createTestAccount();
  
  return nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
}

// Gerçek SMTP sunucusu ayarları
function createProductionTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

export async function initializeEmailService() {
  if (process.env.NODE_ENV === 'production' && process.env.SMTP_HOST) {
    transporter = createProductionTransporter();
    console.log('E-posta servisi production modunda başlatıldı');
  } else {
    transporter = await createDevTransporter();
    console.log('E-posta servisi geliştirme modunda başlatıldı. E-postalar Ethereal.email üzerinde görüntülenebilir.');
  }
}

// Doğrulama token'ı oluştur
export function generateVerificationToken(): string {
  return randomBytes(32).toString('hex');
}

// Doğrulama e-postası gönder
export async function sendVerificationEmail(email: string, token: string, userId: number): Promise<{ success: boolean, previewUrl?: string }> {
  try {
    if (!transporter) {
      await initializeEmailService();
    }
    
    // Token için son kullanma tarihi oluştur (24 saat)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    // Token'ı veritabanına kaydet
    await storage.updateUserVerificationToken(userId, token, expiresAt);
    
    // Doğrulama URL'sini oluştur
    const verifyUrl = `${process.env.APP_URL || 'http://localhost:5000'}/api/verify-email?token=${token}`;
    
    // E-posta içeriği
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Exaimen" <noreply@exaimen.app>',
      to: email,
      subject: 'Exaimen - E-posta Adresinizi Doğrulayın',
      text: `Merhaba!\n\nExaimen hesabınızı tamamlamak için lütfen e-posta adresinizi doğrulayın.\n\nDoğrulama Linki: ${verifyUrl}\n\nBu link 24 saat sonra geçerliliğini yitirecektir.\n\nTeşekkürler,\nExaimen Ekibi`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #3B82F6;">Exaimen - E-posta Doğrulama</h2>
          <p>Merhaba!</p>
          <p>Exaimen hesabınızı tamamlamak için lütfen e-posta adresinizi doğrulayın.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verifyUrl}" style="background-color: #3B82F6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">E-posta Adresimi Doğrula</a>
          </div>
          <p style="font-size: 0.9em; color: #666;">Bu link 24 saat sonra geçerliliğini yitirecektir.</p>
          <p>Teşekkürler,<br>Exaimen Ekibi</p>
        </div>
      `,
    };
    
    // E-postayı gönder
    const info = await transporter.sendMail(mailOptions);
    
    // Geliştirme ortamında ethereal.email URL'sini döndür
    let previewUrl = undefined;
    if (process.env.NODE_ENV !== 'production') {
      // @ts-ignore - nodemailer getTestMessageUrl tipini geçiyoruz
      const testUrl = nodemailer.getTestMessageUrl(info);
      if (testUrl && typeof testUrl === 'string') {
        previewUrl = testUrl;
      }
    }
    
    return { 
      success: true, 
      previewUrl
    };
  } catch (error) {
    console.error('E-posta gönderme hatası:', error);
    return { success: false };
  }
}

// E-posta doğrulama tokenini doğrula
export async function verifyEmailToken(token: string): Promise<{ success: boolean, userId?: number }> {
  try {
    // Token ile kullanıcıyı bul
    const user = await storage.getUserByVerificationToken(token);
    
    if (!user) {
      return { success: false };
    }
    
    // Token geçerlilik süresini kontrol et
    if (user.verificationTokenExpires && new Date() > new Date(user.verificationTokenExpires)) {
      return { success: false };
    }
    
    // Kullanıcıyı doğrulanmış olarak işaretle
    await storage.updateUserVerificationStatus(user.id, true);
    
    // Token bilgilerini temizle
    await storage.clearUserVerificationToken(user.id);
    
    return { success: true, userId: user.id };
  } catch (error) {
    console.error('Token doğrulama hatası:', error);
    return { success: false };
  }
}