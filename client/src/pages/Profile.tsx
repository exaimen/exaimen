import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import ProfileHeader from "@/components/social/ProfileHeader";
import { useLocation } from "wouter";

export default function Profile() {
  const { currentUser } = useAppContext();
  const { currentLanguage, t } = useLanguage();
  const [location] = useLocation();
  
  // URL'den user id parametresini al
  const urlParts = location.split('/');
  const userId = urlParts.length > 2 ? parseInt(urlParts[2]) : currentUser?.id;
  const isCurrentUser = userId === currentUser?.id;
  
  // Dil çeviri fonksiyonu
  const getTranslation = (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      tr: {
        sharedTopics: "Paylaşılan Konular",
        userTopics: "Kullanıcının Konuları",
        noTopicsShared: "Henüz konu paylaşmadınız. Konularınızı paylaşarak diğer kullanıcılarla öğrenme serüveninize ortak olun!",
        noUserTopics: "Bu kullanıcı henüz konu paylaşmamış."
      },
      en: {
        sharedTopics: "Shared Topics",
        userTopics: "User's Topics",
        noTopicsShared: "You haven't shared any topics yet. Share your topics to join your learning journey with other users!",
        noUserTopics: "This user hasn't shared any topics yet."
      },
      es: {
        sharedTopics: "Temas Compartidos",
        userTopics: "Temas del Usuario",
        noTopicsShared: "Aún no has compartido ningún tema. ¡Comparte tus temas para unirte a tu viaje de aprendizaje con otros usuarios!",
        noUserTopics: "Este usuario aún no ha compartido ningún tema."
      },
      ru: {
        sharedTopics: "Общие темы",
        userTopics: "Темы пользователя",
        noTopicsShared: "Вы еще не поделились ни одной темой. Поделитесь своими темами, чтобы присоединиться к своему учебному путешествию с другими пользователями!",
        noUserTopics: "Этот пользователь еще не поделился ни одной темой."
      },
      az: {
        sharedTopics: "Paylaşılan Mövzular",
        userTopics: "İstifadəçinin Mövzuları",
        noTopicsShared: "Hələ heç bir mövzu paylaşmamısınız. Digər istifadəçilərlə öyrənmə səyahətinizə qoşulmaq üçün mövzularınızı paylaşın!",
        noUserTopics: "Bu istifadəçi hələ heç bir mövzu paylaşmayıb."
      },
      ar: {
        sharedTopics: "المواضيع المشتركة",
        userTopics: "مواضيع المستخدم",
        noTopicsShared: "لم تشارك أي مواضيع بعد. شارك مواضيعك للانضمام إلى رحلة التعلم الخاصة بك مع المستخدمين الآخرين!",
        noUserTopics: "لم يشارك هذا المستخدم أي مواضيع بعد."
      },
      fa: {
        sharedTopics: "موضوعات اشتراکی",
        userTopics: "موضوعات کاربر",
        noTopicsShared: "هنوز هیچ موضوعی به اشتراک نگذاشته‌اید. موضوعات خود را به اشتراک بگذارید تا در سفر یادگیری خود با سایر کاربران شرکت کنید!",
        noUserTopics: "این کاربر هنوز هیچ موضوعی به اشتراک نگذاشته است."
      },
      zh: {
        sharedTopics: "共享主题",
        userTopics: "用户主题",
        noTopicsShared: "您还没有分享任何主题。分享您的主题，与其他用户一起加入您的学习之旅！",
        noUserTopics: "此用户尚未分享任何主题。"
      },
      ja: {
        sharedTopics: "共有トピック",
        userTopics: "ユーザーのトピック",
        noTopicsShared: "まだトピックを共有していません。他のユーザーと学習の旅に参加するために、あなたのトピックを共有してください！",
        noUserTopics: "このユーザーはまだトピックを共有していません。"
      },
      ko: {
        sharedTopics: "공유된 주제",
        userTopics: "사용자의 주제",
        noTopicsShared: "아직 주제를 공유하지 않았습니다. 다른 사용자들과 학습 여정에 참여하기 위해 주제를 공유하세요!",
        noUserTopics: "이 사용자는 아직 주제를 공유하지 않았습니다."
      }
    };
    
    return translations[currentLanguage.code]?.[key] || translations.tr[key] || key;
  };

  return (
    <div className="animate-fadeIn px-2 sm:px-4 md:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Profil başlık kısmı */}
      <ProfileHeader userId={userId || currentUser?.id || 0} isCurrentUser={isCurrentUser} />
      
      {/* Konular Başlığı */}
      <div className="mb-4 sm:mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-center">{getTranslation('sharedTopics')}</h2>
      </div>
      
      {/* Konular Bölümü */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-lg sm:text-xl">{getTranslation('userTopics')}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
            {isCurrentUser 
              ? getTranslation('noTopicsShared')
              : getTranslation('noUserTopics')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}