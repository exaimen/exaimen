import nodemailer from 'nodemailer';
import sgMail from '@sendgrid/mail';
import { randomBytes } from 'crypto';
import { storage } from './storage';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  console.log('✅ SendGrid API key set successfully');
} else {
  console.log('❌ SendGrid API key not found');
}

// Development transporter (Ethereal.email)
async function createDevTransporter() {
  const testAccount = await nodemailer.createTestAccount();
  
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
}

// Send email with SendGrid
async function sendWithSendGrid(mailOptions: any) {
  try {
    const msg = {
      to: mailOptions.to,
      from: process.env.SENDGRID_FROM_EMAIL || 'noreply@exaimen.com',
      subject: mailOptions.subject,
      text: mailOptions.text,
      html: mailOptions.html,
    };
    
    await sgMail.send(msg);
    console.log('✅ SendGrid email sent successfully');
  } catch (error) {
    console.error('❌ SendGrid email error:', error);
    throw error;
  }
}

// Initialize email service
export async function initializeEmailService() {
  console.log('🔍 EMAIL SERVICE INITIALIZATION:');
  console.log('SENDGRID_API_KEY exists:', !!process.env.SENDGRID_API_KEY);
  console.log('SENDGRID_FROM_EMAIL:', process.env.SENDGRID_FROM_EMAIL);
  console.log('NODE_ENV:', process.env.NODE_ENV);
  
  if (process.env.SENDGRID_API_KEY) {
    console.log('🚀 E-posta servisi SendGrid ile başlatıldı - gerçek e-postalar gönderilecek');
  } else {
    console.log('📧 E-posta servisi geliştirme modunda başlatıldı. E-postalar Ethereal.email üzerinde görüntülenebilir.');
  }
}

// Generate verification token
export function generateVerificationToken(): string {
  return randomBytes(32).toString('hex');
}

// Send verification email
export async function sendVerificationEmail(email: string, token: string, userId: number): Promise<{ success: boolean, previewUrl?: string }> {
  try {
    const frontendUrl = process.env.APP_URL || 'http://localhost:5000';
    const verifyUrl = `${frontendUrl}/verify-email?token=${token}`;
    
    const mailOptions = {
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
      console.log('🚀 SendGrid ile gerçek e-posta gönderiliyor...');
      await sendWithSendGrid(mailOptions);
      console.log(`✅ SendGrid ile gerçek doğrulama e-postası gönderildi: ${email}`);
    } else {
      // SendGrid API anahtarı yoksa test maili gönder
      console.log('📧 Test e-postası gönderiliyor...');
      const transporter = await createDevTransporter();
      
      // Test e-postasını gönder
      const info = await transporter.sendMail(mailOptions);
      
      // Geliştirme ortamında ethereal.email URL'sini döndür
      const testUrl = nodemailer.getTestMessageUrl(info);
      if (testUrl && typeof testUrl === 'string') {
        previewUrl = testUrl;
        console.log(`📧 Doğrulama e-postası test ortamında gönderildi. Önizleme: ${previewUrl}`);
      }
    }
    
    return { 
      success: true, 
      previewUrl
    };
  } catch (error) {
    console.error('❌ E-posta gönderme hatası:', error);
    return { success: false };
  }
}

// Verify email token
export async function verifyEmailToken(token: string): Promise<{ success: boolean, userId?: number, alreadyVerified?: boolean }> {
  try {
    console.log('🔍 Verifying token:', token);
    
    // Find user by verification token
    const user = await storage.getUserByVerificationToken(token);
    
    if (!user) {
      console.log('❌ User not found for token');
      return { success: false };
    }
    
    console.log('✅ User found:', user.id, user.email);
    
    // Check if user is already verified
    if (user.verified) {
      console.log('ℹ️ User already verified');
      return { success: false, alreadyVerified: true };
    }
    
    // Check token expiration
    if (user.verificationTokenExpires && new Date() > new Date(user.verificationTokenExpires)) {
      console.log('❌ Token expired');
      return { success: false };
    }
    
    // Mark user as verified
    await storage.updateUserVerificationStatus(user.id, true);
    console.log('✅ User marked as verified');
    
    // Clear verification token
    await storage.clearUserVerificationToken(user.id);
    console.log('✅ Verification token cleared');
    
    return { success: true, userId: user.id };
  } catch (error) {
    console.error('❌ Token verification error:', error);
    return { success: false };
  }
}