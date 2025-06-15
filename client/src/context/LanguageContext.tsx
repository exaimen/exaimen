import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
};

export const languages: Language[] = [
  { code: "tr", name: "Turkish", flag: "🇹🇷", nativeName: "Türkçe" },
  { code: "en", name: "English", flag: "🇬🇧", nativeName: "English" },
  { code: "es", name: "Spanish", flag: "🇪🇸", nativeName: "Español" },
  { code: "ru", name: "Russian", flag: "🇷🇺", nativeName: "Русский" },
  { code: "az", name: "Azerbaijani", flag: "🇦🇿", nativeName: "Azərbaycan" },
  { code: "ar", name: "Arabic", flag: "🇸🇦", nativeName: "العربية" },
  { code: "fa", name: "Persian", flag: "🇮🇷", nativeName: "فارسی" },
  { code: "zh", name: "Chinese", flag: "🇨🇳", nativeName: "中文" },
  { code: "ja", name: "Japanese", flag: "🇯🇵", nativeName: "日本語" },
  { code: "ko", name: "Korean", flag: "🇰🇷", nativeName: "한국어" }
];

// TR dili için çeviriler
export const translations: Record<string, Record<string, string>> = {
  tr: {
    // Genel
    "app.name": "exaimen",
    "app.slogan": "Dünyanın ilk sosyal öğrenme platformu",
    
    // Navigasyon
    "nav.home": "Ana Sayfa",
    "nav.topics": "Konular",
    "nav.flashcards": "Kartlar",
    "nav.notes": "Notlar",
    "nav.focus": "Odaklan",
    "nav.explore": "Keşfet",
    "nav.profile": "Profil",
    "nav.stats": "İstatistikler",
    "nav.city": "Şehir",
    
    // Profil
    "profile.followers": "Takipçi",
    "profile.following": "Takip Edilen",
    "profile.posts": "Gönderiler",
    "profile.follow": "Takip Et",
    "profile.following.button": "Takip Ediliyor",
    "profile.edit": "Profil Düzenle",
    "profile.settings": "Kullanıcı Ayarları",
    "profile.language": "Dil Değiştir",
    "profile.countries": "Ülke Ayarları",
    "profile.likes": "Beğendiklerim",
    "profile.saved": "Kaydedilenler",
    "profile.logout": "Çıkış Yap",
    "profile.delete": "Hesabı Sil",
    "profile.generate.avatar": "Random Avatar Oluştur",
    "profile.avatar.url": "Profil Resmi URL'si",
    "profile.password.change": "Şifre (Değiştirmek istemiyorsanız boş bırakın)",
    "profile.new.password": "Yeni Şifre",
    "profile.update.success": "Profil bilgileriniz güncellendi.",
    
    // Formlar
    "form.save": "Kaydet",
    "form.cancel": "İptal",
    "form.delete": "Sil",
    "form.create": "Oluştur",
    "form.edit": "Düzenle",
    "form.search": "Ara",
    
    // Bildirimler
    "toast.success": "Başarılı!",
    "toast.error": "Hata",
    "toast.warning": "Uyarı",
    "toast.info": "Bilgi",
    
    // Genel
    "common.save": "Kaydet",
    "common.saving": "Kaydediliyor...",
    "common.success": "Başarılı!",
    "common.error": "Hata",
    "common.select.language": "Uygulamanın dilini seçin",
    "auth.login.required": "Oturum açmanız gerekiyor",
    
    // Paylaşım
    "post.create": "Paylaş",
    "post.placeholder": "Ne düşünüyorsun? Konularını veya kartlarını paylaşabilirsin...",
    "post.add.image": "Resim Ekle",
    "post.sharing": "Paylaşılıyor...",
    
    // Kartlar
    "card.question": "Soru",
    "card.answer": "Cevap",
    "card.show.answer": "Cevabı Göster",
    "card.next": "Sonraki",
    "card.easy": "Kolay",
    "card.medium": "Orta",
    "card.hard": "Zor",
    "card.create": "Yeni Kart",
    "card.createWithAI": "AI ile Oluştur",
    "card.card": "kart",
    "card.study.topic": "Bu Konudan Çalış",
    "card.study.random": "Rastgele Çalış",
    "card.study.custom": "Özel Çalışma",
    "card.subtopics.show": "Alt Konuları Göster",
    "card.no.cards": "Bu konuda çalışılacak kart bulunamadı. Lütfen önce birkaç kart ekleyin.",
    "card.session.mode": "Oturum Modu",
    "card.start.study": "Çalışmaya Başla",
    
    // Kart İnceleme
    "review.wait.seconds": "1.5s bekleyin...",
    "review.show.answer": "Cevabı Göster",
    "review.flip.instruction": "Cevabı düşündükten sonra kartı çevirin",
    "review.difficulty.hard": "Zor",
    "review.difficulty.medium": "Orta",
    "review.difficulty.easy": "Kolay",
    "review.knowledge.question": "Bu kartı ne kadar iyi biliyorsunuz?",
    
    // Konular
    "topic.new": "Yeni Konu",
    "topic.create": "Yeni Konu",
    "topic.subtopic": "alt konu",
    "topic.mainTopics": "Ana Konular",
    "topic.edit": "Konuyu Düzenle",
    "topic.delete": "Konuyu Sil",
    "topic.deleted": "Konu silindi.",
    "topic.shared": "Konu paylaşıldı!",
    "topic.share.description": "Konunuz Keşfet sayfasında görünecek.",
    "topic.share.error": "Konu paylaşılırken bir hata oluştu.",
    
    // Çalışma
    "study.studyFromTopic": "Bu Konudan Çalış",
    "study.randomStudy": "Random Çalışma",
    
    // Genel
    "general.statistics": "İstatistikler",
    
    // Giriş/Kayıt
    "auth.login": "Giriş Yap",
    "auth.register": "Kaydol",
    "auth.logout": "Çıkış Yap",
    "auth.username": "Kullanıcı Adı",
    "auth.password": "Şifre",
    "auth.email": "E-posta",
    "auth.name": "Ad Soyad",
    
    // Ülke ayarları
    "country.title": "Ülke Ayarları",
    "country.description": "Takip etmek istediğiniz ülkelerdeki eğitim içeriklerini seçin.",
    "country.primary": "Ana Ülke",
    
    // Onay kutuları
    "confirm.delete.title": "Silmek istediğinize emin misiniz?",
    "confirm.delete.description": "Bu işlem geri alınamaz.",
    "confirm.logout.title": "Çıkış yapmak istediğinize emin misiniz?",
    "confirm.delete.account.title": "Hesabınızı silmek istediğinize emin misiniz?",
    "confirm.delete.account.description": "Bu işlem geri alınamaz. Hesabınız ve tüm verileriniz kalıcı olarak silinecektir."
  },
  
  // İngilizce çeviriler
  en: {
    // General
    "app.name": "exaimen",
    "app.slogan": "World's first social learning platform",
    
    // Navigation
    "nav.home": "Home",
    "nav.topics": "Topics",
    "nav.flashcards": "Flashcards",
    "nav.notes": "Notes",
    "nav.focus": "Focus",
    "nav.explore": "Explore",
    "nav.profile": "Profile",
    "nav.stats": "Statistics",
    "nav.city": "City",
    
    // Profile
    "profile.followers": "Followers",
    "profile.following": "Following",
    "profile.posts": "Posts",
    "profile.follow": "Follow",
    "profile.following.button": "Following",
    "profile.edit": "Edit Profile",
    "profile.settings": "User Settings",
    "profile.language": "Change Language",
    "profile.countries": "Country Settings",
    "profile.likes": "Likes",
    "profile.saved": "Saved",
    "profile.logout": "Log Out",
    "profile.delete": "Delete Account",
    "profile.generate.avatar": "Generate Random Avatar",
    "profile.avatar.url": "Profile Picture URL",
    "profile.password.change": "Password (Leave empty if you don't want to change)",
    "profile.new.password": "New Password",
    "profile.update.success": "Your profile has been updated successfully.",
    
    // Forms
    "form.save": "Save",
    "form.cancel": "Cancel",
    "form.delete": "Delete",
    "form.create": "Create",
    "form.edit": "Edit",
    "form.search": "Search",
    
    // Notifications
    "toast.success": "Success!",
    "toast.error": "Error",
    "toast.warning": "Warning",
    "toast.info": "Info",
    
    // Common
    "common.save": "Save",
    "common.saving": "Saving...",
    "common.success": "Success!",
    "common.error": "Error",
    "common.select.language": "Select the language for the application",
    "auth.login.required": "You must be logged in",
    
    // Sharing
    "post.create": "Post",
    "post.placeholder": "What's on your mind? Share your topics or flashcards...",
    "post.add.image": "Add Image",
    "post.sharing": "Posting...",
    
    // Flashcards
    "card.question": "Question",
    "card.answer": "Answer",
    "card.show.answer": "Show Answer",
    "card.next": "Next",
    "card.easy": "Easy",
    "card.medium": "Medium",
    "card.hard": "Hard",
    "card.create": "New Card",
    "card.createWithAI": "Create with AI",
    "card.card": "card",
    "card.study.topic": "Study from This Topic",
    "card.study.random": "Study Random",
    "card.study.custom": "Custom Study",
    "card.subtopics.show": "Show Subtopics",
    "card.no.cards": "No cards found to study in this topic. Please add some cards first.",
    "card.session.mode": "Session Mode",
    "card.start.study": "Start Study",
    
    // Card Review
    "review.wait.seconds": "Wait 1.5s...",
    "review.show.answer": "Show Answer",
    "review.flip.instruction": "Think about the answer before flipping the card",
    "review.difficulty.hard": "Hard",
    "review.difficulty.medium": "Medium",
    "review.difficulty.easy": "Easy",
    "review.knowledge.question": "How well do you know this card?",
    
    // Topics
    "topic.new": "New Topic",
    "topic.create": "New Topic",
    "topic.subtopic": "subtopic",
    "topic.mainTopics": "Main Topics",
    "topic.edit": "Edit Topic",
    "topic.delete": "Delete Topic",
    
    // Study
    "study.studyFromTopic": "Study from This Topic",
    "study.randomStudy": "Random Study",
    
    // General
    "general.statistics": "Statistics",
    
    // Auth
    "auth.login": "Log In",
    "auth.register": "Register",
    "auth.logout": "Log Out",
    "auth.username": "Username",
    "auth.password": "Password",
    "auth.email": "Email",
    "auth.name": "Full Name",
    
    // Country settings
    "country.title": "Country Settings",
    "country.description": "Select educational content from countries you want to follow.",
    "country.primary": "Primary Country",
    
    // Confirmations
    "confirm.delete.title": "Are you sure you want to delete?",
    "confirm.delete.description": "This action cannot be undone.",
    "confirm.logout.title": "Are you sure you want to log out?",
    "confirm.delete.account.title": "Are you sure you want to delete your account?",
    "confirm.delete.account.description": "This action cannot be undone. Your account and all your data will be permanently deleted."
  }
};

// Rusça çeviriler
translations["ru"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "Первая в мире платформа социального обучения",
  
  // Navigation
  "nav.home": "Главная",
  "nav.topics": "Темы",
  "nav.flashcards": "Карточки",
  "nav.notes": "Заметки",
  "nav.focus": "Фокус",
  "nav.explore": "Исследовать",
  "nav.profile": "Профиль",
  "nav.stats": "Статистика",
  "nav.city": "Город",
  
  // Profile
  "profile.followers": "Подписчики",
  "profile.following": "Подписки",
  "profile.posts": "Посты",
  "profile.follow": "Подписаться",
  "profile.following.button": "Подписан",
  "profile.edit": "Редактировать профиль",
  "profile.settings": "Настройки пользователя",
  "profile.language": "Изменить язык",
  "profile.countries": "Настройки страны",
  "profile.likes": "Понравившиеся",
  "profile.saved": "Сохраненные",
  "profile.logout": "Выйти",
  "profile.delete": "Удалить аккаунт",
  "profile.generate.avatar": "Сгенерировать случайный аватар",
  "profile.avatar.url": "URL изображения профиля",
  "profile.password.change": "Пароль (Оставьте пустым, если не хотите менять)",
  "profile.new.password": "Новый пароль",
  "profile.update.success": "Ваш профиль успешно обновлен.",
  
  // Forms
  "form.save": "Сохранить",
  "form.cancel": "Отмена",
  "form.delete": "Удалить",
  "form.create": "Создать",
  "form.edit": "Редактировать",
  "form.search": "Поиск",
  
  // Notifications
  "toast.success": "Успешно!",
  "toast.error": "Ошибка",
  "toast.warning": "Предупреждение",
  "toast.info": "Информация",
  
  // Common
  "common.save": "Сохранить",
  "common.saving": "Сохранение...",
  "common.success": "Успешно!",
  "common.error": "Ошибка",
  "common.select.language": "Выберите язык приложения",
  "auth.login.required": "Вы должны войти в систему",
  
  // Sharing
  "post.create": "Опубликовать",
  "post.placeholder": "О чем вы думаете? Поделитесь своими темами или карточками...",
  "post.add.image": "Добавить изображение",
  "post.sharing": "Публикация...",
  
  // Flashcards
  "card.question": "Вопрос",
  "card.answer": "Ответ",
  "card.show.answer": "Показать ответ",
  "card.next": "Следующий",
  "card.easy": "Легко",
  "card.medium": "Средне",
  "card.hard": "Сложно",
  "card.create": "Новая карточка",
  "card.createWithAI": "Создать с ИИ",
  "card.card": "карточка",
  
  // Обзор карточек
  "review.wait.seconds": "Подождите 1.5с...",
  "review.show.answer": "Показать ответ",
  "review.flip.instruction": "Подумайте об ответе перед переворачиванием карточки",
  "review.difficulty.hard": "Сложно",
  "review.difficulty.medium": "Средне",
  "review.difficulty.easy": "Легко",
  "review.knowledge.question": "Насколько хорошо вы знаете эту карточку?",
  
  // Topics
  "topic.new": "Новая тема",
  "topic.create": "Новая тема",
  "topic.subtopic": "подтема",
  "topic.mainTopics": "Основные темы",
  "topic.edit": "Редактировать тему",
  "topic.delete": "Удалить тему",
  
  // Study
  "study.studyFromTopic": "Изучить из этой темы",
  "study.randomStudy": "Случайное изучение",
  
  // General
  "general.statistics": "Статистика",
  
  // Auth
  "auth.login": "Войти",
  "auth.register": "Регистрация",
  "auth.logout": "Выйти",
  "auth.username": "Имя пользователя",
  "auth.password": "Пароль",
  "auth.email": "Эл. почта",
  "auth.name": "Полное имя",
  
  // Country settings
  "country.title": "Настройки страны",
  "country.description": "Выберите образовательный контент из стран, за которыми хотите следить.",
  "country.primary": "Основная страна",
  
  // Confirmations
  "confirm.delete.title": "Вы уверены, что хотите удалить?",
  "confirm.delete.description": "Это действие нельзя отменить.",
  "confirm.logout.title": "Вы уверены, что хотите выйти?",
  "confirm.delete.account.title": "Вы уверены, что хотите удалить свой аккаунт?",
  "confirm.delete.account.description": "Это действие нельзя отменить. Ваш аккаунт и все ваши данные будут удалены навсегда."
};

// Azerbaycan Türkçesi
translations["az"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "Dünyanın ilk sosyal öğrənmə platforması",
  
  // Navigation
  "nav.home": "Ana Səhifə",
  "nav.topics": "Mövzular",
  "nav.flashcards": "Kartlar",
  "nav.notes": "Qeydlər",
  "nav.focus": "Diqqət",
  "nav.explore": "Kəşf Et",
  "nav.profile": "Profil",
  "nav.stats": "Statistika",
  "nav.city": "Şəhər",
  
  // Profile
  "profile.followers": "İzləyicilər",
  "profile.following": "İzlənilənlər",
  "profile.posts": "Paylaşımlar",
  "profile.follow": "İzlə",
  "profile.following.button": "İzlənilir",
  "profile.edit": "Profili Redaktə Et",
  "profile.settings": "İstifadəçi Ayarları",
  "profile.language": "Dili Dəyiş",
  "profile.countries": "Ölkə Ayarları",
  "profile.likes": "Bəyənilənlər",
  "profile.saved": "Saxlanılanlar",
  "profile.logout": "Çıxış",
  "profile.delete": "Hesabı Sil",
  
  // Kartlar
  "card.create": "Yeni Kart",
  "card.createWithAI": "AI ilə Yarat",
  "card.card": "kart",
  
  // Kart Baxışı
  "review.wait.seconds": "1.5s gözləyin...",
  "review.show.answer": "Cavabı Göstər",
  "review.flip.instruction": "Kartı çevirmədən əvvəl cavab haqqında düşünün",
  "review.difficulty.hard": "Çətin",
  "review.difficulty.medium": "Orta",
  "review.difficulty.easy": "Asan",
  "review.knowledge.question": "Bu kartı nə qədər yaxşı bilirsiniz?",
  
  // Mövzular
  "topic.create": "Yeni Mövzu",
  "topic.subtopic": "alt mövzu",
  "topic.mainTopics": "Əsas Mövzular",
  
  // Təhsil
  "study.studyFromTopic": "Bu Mövzudan Öyrən",
  "study.randomStudy": "Təsadüfi Öyrənmə",
  
  // Ümumi
  "general.statistics": "Statistika"
};

// İspanyolca
translations["es"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "Primera plataforma de aprendizaje social del mundo",
  
  // Navigation
  "nav.home": "Inicio",
  "nav.topics": "Temas",
  "nav.flashcards": "Tarjetas",
  "nav.notes": "Notas",
  "nav.focus": "Enfoque",
  "nav.explore": "Explorar",
  "nav.profile": "Perfil",
  "nav.stats": "Estadísticas",
  "nav.city": "Ciudad",
  
  // Profile
  "profile.followers": "Seguidores",
  "profile.following": "Siguiendo",
  "profile.posts": "Publicaciones",
  "profile.follow": "Seguir",
  "profile.following.button": "Siguiendo",
  "profile.edit": "Editar Perfil",
  "profile.settings": "Configuración de Usuario",
  "profile.language": "Cambiar Idioma",
  "profile.countries": "Configuración de País",
  "profile.likes": "Me Gusta",
  "profile.saved": "Guardados",
  "profile.logout": "Cerrar Sesión",
  "profile.delete": "Eliminar Cuenta",
  
  // Tarjetas
  "card.create": "Nueva Tarjeta",
  "card.createWithAI": "Crear con IA",
  "card.card": "tarjeta",
  
  // Temas
  "topic.create": "Nuevo Tema",
  "topic.subtopic": "subtema",
  "topic.mainTopics": "Temas Principales",
  
  // Estudio
  "study.studyFromTopic": "Estudiar de Este Tema",
  "study.randomStudy": "Estudio Aleatorio",
  
  // General
  "general.statistics": "Estadísticas",
  
  // Revisión de Tarjetas
  "review.wait.seconds": "Espera 1.5s...",
  "review.show.answer": "Mostrar Respuesta",
  "review.flip.instruction": "Piensa en la respuesta antes de voltear la tarjeta",
  "review.difficulty.hard": "Difícil",
  "review.difficulty.medium": "Medio",
  "review.difficulty.easy": "Fácil",
  "review.knowledge.question": "¿Qué tan bien conoces esta tarjeta?"
};

// Arapça
translations["ar"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "أول منصة تعلم اجتماعي في العالم",
  
  // Navigation
  "nav.home": "الرئيسية",
  "nav.topics": "المواضيع",
  "nav.flashcards": "البطاقات",
  "nav.notes": "الملاحظات",
  "nav.focus": "التركيز",
  "nav.explore": "استكشف",
  "nav.profile": "الملف الشخصي",
  "nav.stats": "الإحصائيات",
  "nav.city": "المدينة",
  
  // Profile
  "profile.followers": "المتابعون",
  "profile.following": "يتابع",
  "profile.posts": "المنشورات",
  "profile.follow": "متابعة",
  "profile.following.button": "يتابع",
  "profile.edit": "تعديل الملف الشخصي",
  "profile.settings": "إعدادات المستخدم",
  "profile.language": "تغيير اللغة",
  "profile.countries": "إعدادات البلد",
  "profile.likes": "الإعجابات",
  "profile.saved": "المحفوظات",
  "profile.logout": "تسجيل الخروج",
  "profile.delete": "حذف الحساب",
  
  // البطاقات
  "card.create": "بطاقة جديدة",
  "card.createWithAI": "إنشاء بالذكاء الاصطناعي",
  "card.card": "بطاقة",
  
  // المواضيع
  "topic.create": "موضوع جديد",
  "topic.subtopic": "موضوع فرعي",
  "topic.mainTopics": "المواضيع الرئيسية",
  
  // الدراسة
  "study.studyFromTopic": "ادرس من هذا الموضوع",
  "study.randomStudy": "دراسة عشوائية",
  
  // عام
  "general.statistics": "الإحصائيات",
  
  // مراجعة البطاقات
  "review.wait.seconds": "انتظر 1.5 ثانية...",
  "review.show.answer": "إظهار الإجابة",
  "review.flip.instruction": "فكر في الإجابة قبل قلب البطاقة",
  "review.difficulty.hard": "صعب",
  "review.difficulty.medium": "متوسط",
  "review.difficulty.easy": "سهل",
  "review.knowledge.question": "كم تعرف هذه البطاقة جيداً؟"
};

// Farsça
translations["fa"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "اولین پلتفرم یادگیری اجتماعی جهان",
  
  // Navigation
  "nav.home": "خانه",
  "nav.topics": "موضوعات",
  "nav.flashcards": "کارت‌ها",
  "nav.notes": "یادداشت‌ها",
  "nav.focus": "تمرکز",
  "nav.explore": "کاوش",
  "nav.profile": "پروفایل",
  "nav.stats": "آمار",
  "nav.city": "شهر",
  
  // Profile
  "profile.followers": "دنبال‌کنندگان",
  "profile.following": "دنبال‌شده",
  "profile.posts": "پست‌ها",
  "profile.follow": "دنبال کردن",
  "profile.following.button": "دنبال می‌کند",
  "profile.edit": "ویرایش پروفایل",
  "profile.settings": "تنظیمات کاربر",
  "profile.language": "تغییر زبان",
  "profile.countries": "تنظیمات کشور",
  "profile.likes": "پسندیده‌ها",
  "profile.saved": "ذخیره‌شده‌ها",
  "profile.logout": "خروج",
  "profile.delete": "حذف حساب",
  
  // کارت‌ها
  "card.create": "کارت جدید",
  "card.createWithAI": "ایجاد با هوش مصنوعی",
  "card.card": "کارت",
  
  // موضوعات
  "topic.create": "موضوع جدید",
  "topic.subtopic": "زیرموضوع",
  "topic.mainTopics": "موضوعات اصلی",
  
  // مطالعه
  "study.studyFromTopic": "از این موضوع مطالعه کن",
  "study.randomStudy": "مطالعه تصادفی",
  
  // عمومی
  "general.statistics": "آمار",
  
  // بازبینی کارت‌ها
  "review.wait.seconds": "1.5 ثانیه صبر کنید...",
  "review.show.answer": "نمایش پاسخ",
  "review.flip.instruction": "قبل از برگرداندن کارت به پاسخ فکر کنید",
  "review.difficulty.hard": "سخت",
  "review.difficulty.medium": "متوسط",
  "review.difficulty.easy": "آسان",
  "review.knowledge.question": "این کارت را چقدر خوب می‌دانید؟"
};

// Çینce
translations["zh"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "世界第一个社交学习平台",
  
  // Navigation
  "nav.home": "首页",
  "nav.topics": "主题",
  "nav.flashcards": "卡片",
  "nav.notes": "笔记",
  "nav.focus": "专注",
  "nav.explore": "探索",
  "nav.profile": "个人资料",
  "nav.stats": "统计",
  "nav.city": "城市",
  
  // Profile
  "profile.followers": "关注者",
  "profile.following": "正在关注",
  "profile.posts": "帖子",
  "profile.follow": "关注",
  "profile.following.button": "正在关注",
  "profile.edit": "编辑资料",
  "profile.settings": "用户设置",
  "profile.language": "更改语言",
  "profile.countries": "国家设置",
  "profile.likes": "喜欢",
  "profile.saved": "已保存",
  "profile.logout": "退出",
  "profile.delete": "删除账户",
  
  // 卡片
  "card.create": "新卡片",
  "card.createWithAI": "AI创建",
  "card.card": "卡片",
  
  // 主题
  "topic.create": "新主题",
  "topic.subtopic": "子主题",
  "topic.mainTopics": "主要主题",
  
  // 学习
  "study.studyFromTopic": "从此主题学习",
  "study.randomStudy": "随机学习",
  
  // 通用
  "general.statistics": "统计",
  
  // 卡片复习
  "review.wait.seconds": "等待1.5秒...",
  "review.show.answer": "显示答案",
  "review.flip.instruction": "翻转卡片前请先思考答案",
  "review.difficulty.hard": "困难",
  "review.difficulty.medium": "中等",
  "review.difficulty.easy": "简单",
  "review.knowledge.question": "您对这张卡片的掌握程度如何？"
};

// Japonca
translations["ja"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "世界初のソーシャル学習プラットフォーム",
  
  // Navigation
  "nav.home": "ホーム",
  "nav.topics": "トピック",
  "nav.flashcards": "フラッシュカード",
  "nav.notes": "ノート",
  "nav.focus": "集中",
  "nav.explore": "探索",
  "nav.profile": "プロフィール",
  "nav.stats": "統計",
  "nav.city": "都市",
  
  // Profile
  "profile.followers": "フォロワー",
  "profile.following": "フォロー中",
  "profile.posts": "投稿",
  "profile.follow": "フォロー",
  "profile.following.button": "フォロー中",
  "profile.edit": "プロフィール編集",
  "profile.settings": "ユーザー設定",
  "profile.language": "言語変更",
  "profile.countries": "国の設定",
  "profile.likes": "いいね",
  "profile.saved": "保存済み",
  "profile.logout": "ログアウト",
  "profile.delete": "アカウント削除",
  
  // カード
  "card.create": "新しいカード",
  "card.createWithAI": "AIで作成",
  "card.card": "カード",
  
  // トピック
  "topic.create": "新しいトピック",
  "topic.subtopic": "サブトピック",
  "topic.mainTopics": "メイントピック",
  
  // 学習
  "study.studyFromTopic": "このトピックから学習",
  "study.randomStudy": "ランダム学習",
  
  // 一般
  "general.statistics": "統計",
  
  // カードレビュー
  "review.wait.seconds": "1.5秒お待ちください...",
  "review.show.answer": "答えを表示",
  "review.flip.instruction": "カードをめくる前に答えを考えてください",
  "review.difficulty.hard": "難しい",
  "review.difficulty.medium": "普通",
  "review.difficulty.easy": "簡単",
  "review.knowledge.question": "このカードをどの程度知っていますか？"
};

// Korece
translations["ko"] = {
  // General
  "app.name": "exaimen",
  "app.slogan": "세계 최초의 소셜 러닝 플랫폼",
  
  // Navigation
  "nav.home": "홈",
  "nav.topics": "주제",
  "nav.flashcards": "플래시카드",
  "nav.notes": "노트",
  "nav.focus": "집중",
  "nav.explore": "탐색",
  "nav.profile": "프로필",
  "nav.stats": "통계",
  "nav.city": "도시",
  
  // Profile
  "profile.followers": "팔로워",
  "profile.following": "팔로잉",
  "profile.posts": "게시물",
  "profile.follow": "팔로우",
  "profile.following.button": "팔로우 중",
  "profile.edit": "프로필 편집",
  "profile.settings": "사용자 설정",
  "profile.language": "언어 변경",
  "profile.countries": "국가 설정",
  "profile.likes": "좋아요",
  "profile.saved": "저장됨",
  "profile.logout": "로그아웃",
  "profile.delete": "계정 삭제",
  
  // 카드
  "card.create": "새 카드",
  "card.createWithAI": "AI로 생성",
  "card.card": "카드",
  
  // 주제
  "topic.create": "새 주제",
  "topic.subtopic": "하위 주제",
  "topic.mainTopics": "주요 주제",
  
  // 학습
  "study.studyFromTopic": "이 주제에서 학습",
  "study.randomStudy": "랜덤 학습",
  
  // 일반
  "general.statistics": "통계",
  
  // 카드 복습
  "review.wait.seconds": "1.5초 기다려주세요...",
  "review.show.answer": "답안 보기",
  "review.flip.instruction": "카드를 뒤집기 전에 답을 생각해보세요",
  "review.difficulty.hard": "어려움",
  "review.difficulty.medium": "보통",
  "review.difficulty.easy": "쉬움",
  "review.knowledge.question": "이 카드를 얼마나 잘 알고 있나요?"
};

// Diğer diller için çeviriler burada eklenebilir

type LanguageContextType = {
  currentLanguage: Language;
  setLanguage: (code: string) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(languages[0]); // Default TR
  
  // Sayfa yüklendiğinde localStorage'dan dil ayarını al
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language");
    if (savedLanguage) {
      const lang = languages.find(l => l.code === savedLanguage);
      if (lang) {
        setCurrentLanguage(lang);
      }
    }
  }, []);
  
  // Dili değiştirme fonksiyonu
  const setLanguage = (code: string) => {
    const lang = languages.find(l => l.code === code);
    if (lang) {
      // Dili değiştir ve localStorage'a kaydet
      setCurrentLanguage(lang);
      localStorage.setItem("language", code);
      
      // Diğer bileşenlerin değişikliği farketmesi için event tetikle
      document.dispatchEvent(new Event('languageChanged'));
      
      // Dil değişikliğinin tüm uygulamada etkili olması için küçük bir gecikme ile
      // sayfanın yeniden render'lanmasını sağla. Bu özellikle React'in derin ağaçlarında
      // çevirilerin doğru güncellenmesi için önemli.
      setTimeout(() => {
        // Tüm uygulamadaki mevcut route'u koruyarak yenile
        const currentPath = window.location.pathname;
        window.history.pushState({}, '', currentPath);
        
        // Ek olarak, komponentin yeniden render'lanmasını zorlayan bir durum değişikliği
        setCurrentLanguage(prevLang => {
          // Aynı dil nesnesini döndürüyoruz, ama React bu durumda bile yeniden render'lama yapacak
          return {...prevLang};
        });
      }, 100);
    }
  };
  
  // Çeviri fonksiyonu
  const t = (key: string): string => {
    const languageTranslations = translations[currentLanguage.code] || translations.tr;
    return languageTranslations[key] || key;
  };
  
  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Hook
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}