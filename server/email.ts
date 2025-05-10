import nodemailer from 'nodemailer';
import { randomBytes } from 'crypto';
import { storage } from './storage';
import sgMail from '@sendgrid/mail';

// SendGrid API anahtarını ayarla
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Nodemailer transporter oluştur (geliştirme ortamı için)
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

// SendGrid e-posta servisini kullan
async function sendWithSendGrid(mailOptions: any): Promise<any> {
  try {
    console.log(`SendGrid ile e-posta gönderiliyor: ${mailOptions.to}`);
    
    const response = await sgMail.send({
      to: mailOptions.to,
      from: mailOptions.from || 'test@example.com', // Doğrulanmış e-posta
      subject: mailOptions.subject,
      text: mailOptions.text,
      html: mailOptions.html,
    });
    
    console.log(`SendGrid başarılı yanıt: ${response[0].statusCode}`);
    return response;
  } catch (error: any) {
    console.error('SendGrid gönderim hatası:', error);
    
    // Daha detaylı hata bilgisini logla
    if (error.response) {
      console.error('SendGrid hata ayrıntıları:', {
        statusCode: error.response.statusCode,
        body: error.response.body,
        headers: error.response.headers
      });
    }
    
    throw error;
  }
}

export async function initializeEmailService() {
  // SendGrid API anahtarı varsa, her zaman onu kullanır (geliştirme modunda olsa bile)
  if (process.env.SENDGRID_API_KEY) {
    console.log('E-posta servisi SendGrid ile başlatıldı - gerçek e-postalar gönderilecek');
  } else {
    // SendGrid API anahtarı yoksa, test transporterını kullan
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
    // Token için son kullanma tarihi oluştur (24 saat)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    // Token'ı veritabanına kaydet
    await storage.updateUserVerificationToken(userId, token, expiresAt);
    
    // Doğrulama URL'sini oluştur - dinamik olarak uygulama URL'sini al
    const frontendUrl = process.env.APP_URL || 'http://localhost:5000';
    const verifyUrl = `${frontendUrl}/verify-email?token=${token}`;
    
    // E-posta içeriği
    const mailOptions = {
      from: 'test@example.com', // SendGrid'de doğrulanmış bir e-posta adresi kullanın
      to: email,
      subject: 'Exaimen - E-posta Adresinizi Doğrulayın',
      text: `Merhaba!\n\nExaimen hesabınızı tamamlamak için lütfen e-posta adresinizi doğrulayın.\n\nDoğrulama Linki: ${verifyUrl}\n\nBu link 24 saat sonra geçerliliğini yitirecektir.\n\nTeşekkürler,\nExaimen Ekibi`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #3B82F6; margin: 0; font-size: 28px;">Exaimen</h1>
            <p style="color: #6B7280; margin: 5px 0 0;">Öğrenme Platformu</p>
          </div>
          
          <div style="background-color: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
            <h2 style="color: #1F2937; margin-top: 0;">E-posta Adresinizi Doğrulayın</h2>
            <p style="color: #4B5563; line-height: 1.5;">Merhaba!</p>
            <p style="color: #4B5563; line-height: 1.5;">Exaimen platformuna kaydolduğunuz için teşekkür ederiz. Hesabınızı aktifleştirmek ve tüm özelliklere erişmek için lütfen e-posta adresinizi doğrulayın.</p>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="${verifyUrl}" style="background-color: #3B82F6; color: white; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; box-shadow: 0 2px 5px rgba(59,130,246,0.3);">E-posta Adresimi Doğrula</a>
            </div>
            
            <p style="color: #4B5563; line-height: 1.5;">Ya da aşağıdaki linki tarayıcınıza kopyalayabilirsiniz:</p>
            <p style="word-break: break-all; background: #EFF6FF; padding: 10px; border-radius: 4px; font-size: 13px; color: #1D4ED8;">${verifyUrl}</p>
            
            <p style="font-size: 0.9em; color: #6B7280; margin-top: 30px;">Bu doğrulama bağlantısı 24 saat sonra geçerliliğini yitirecektir.</p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #6B7280; font-size: 14px;">
            <p>Teşekkürler,<br><strong>Exaimen Ekibi</strong></p>
            <p style="margin-top: 20px; font-size: 12px;">Bu e-posta Exaimen platformuna kayıt olduğunuz için gönderilmiştir.</p>
          </div>
        </div>
      `,
    };
    
    let previewUrl = undefined;
    
    // SendGrid API anahtarı varsa her durumda kullan
    if (process.env.SENDGRID_API_KEY) {
      // SendGrid ile gerçek e-posta gönder
      await sendWithSendGrid(mailOptions);
      console.log(`SendGrid ile gerçek doğrulama e-postası gönderildi: ${email}`);
    } else {
      // SendGrid API anahtarı yoksa test maili gönder
      if (!transporter) {
        await initializeEmailService();
      }
      
      // Test e-postasını gönder
      const info = await transporter.sendMail(mailOptions);
      
      // Geliştirme ortamında ethereal.email URL'sini döndür
      // @ts-ignore - nodemailer getTestMessageUrl tipini geçiyoruz
      const testUrl = nodemailer.getTestMessageUrl(info);
      if (testUrl && typeof testUrl === 'string') {
        previewUrl = testUrl;
        console.log(`Doğrulama e-postası test ortamında gönderildi. Önizleme: ${previewUrl}`);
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