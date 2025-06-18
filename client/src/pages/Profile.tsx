import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import ProfileHeader from "@/components/social/ProfileHeader";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Bookmark, Users } from "lucide-react";

export default function Profile() {
  const { currentUser } = useAppContext();
  const { currentLanguage, t } = useLanguage();
  const [location] = useLocation();
  const [selectedSharedTopic, setSelectedSharedTopic] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // URL'den user id parametresini al
  const urlParts = location.split('/');
  const userId = urlParts.length > 2 ? parseInt(urlParts[2]) : currentUser?.id;
  const isCurrentUser = userId === currentUser?.id;

  // Shared topics verilerini çek
  const { data: sharedTopics = [], isLoading: isLoadingSharedTopics } = useQuery({
    queryKey: ['/api/shared-topics', userId],
    queryFn: async () => {
      const response = await fetch(`/api/shared-topics?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch shared topics');
      return response.json();
    },
    enabled: !!userId
  });
  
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
          {isLoadingSharedTopics ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : sharedTopics.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sharedTopics.map((sharedTopic: any) => (
                <div
                  key={sharedTopic.id}
                  className="relative bg-white rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow duration-200"
                  onClick={() => {
                    setSelectedSharedTopic(sharedTopic);
                    setIsDetailModalOpen(true);
                  }}
                >
                  {/* Cover Image */}
                  <div 
                    className="h-32 bg-gradient-to-br from-blue-500 to-purple-600"
                    style={{
                      backgroundImage: sharedTopic.imageUrl 
                        ? `url(${sharedTopic.imageUrl})` 
                        : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  />
                  
                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm mb-1">
                      {sharedTopic.title}
                    </h3>
                    <p className="text-gray-600 text-xs mb-2 line-clamp-2">
                      {sharedTopic.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{sharedTopic.cardCount} kart</span>
                      <div className="flex items-center space-x-3">
                        <span className="flex items-center">
                          <Heart className="w-3 h-3 mr-1" />
                          {sharedTopic.likeCount || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed text-center py-8">
              {isCurrentUser 
                ? getTranslation('noTopicsShared')
                : getTranslation('noUserTopics')}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden p-0">
          {selectedSharedTopic && (
            <>
              {/* Cover photo background area with detay header */}
              <div 
                className="relative text-white min-h-[200px]"
                style={{
                  background: selectedSharedTopic.imageUrl 
                    ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url(${selectedSharedTopic.imageUrl}) center/cover` 
                    : `linear-gradient(135deg, #10B981, #10B981dd)`
                }}
              >
                {/* Detay header */}
                <div className="p-6 pb-0">
                  <h2 className="text-white text-xl font-bold">Detay</h2>
                </div>

                {/* User profile section */}
                <div className="flex items-center justify-between px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">
                        {sharedTopics.find((t: any) => t.id === selectedSharedTopic.id)?.user?.displayName || 'Kullanıcı'}
                      </p>
                      <p className="text-white/70 text-xs">
                        {selectedSharedTopic.cardCount} kart
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interaction buttons */}
                <div className="flex items-center space-x-6 px-6 pb-4">
                  <button className="flex items-center space-x-1 text-white/90 hover:text-white">
                    <Heart className="w-4 h-4" />
                    <span className="text-sm">{selectedSharedTopic.likeCount || 0}</span>
                  </button>
                  <button className="flex items-center space-x-1 text-white/90 hover:text-white">
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-sm">0</span>
                  </button>
                  <button className="flex items-center space-x-1 text-white/90 hover:text-white">
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* White content area */}
              <div className="p-6 bg-white">
                {/* Description */}
                <div className="mb-6">
                  <p className="text-gray-700 leading-relaxed">
                    {selectedSharedTopic.description}
                  </p>
                </div>
                
                {/* Action buttons */}
                <div className="flex space-x-3">
                  <Button
                    className="flex-1"
                    onClick={() => {
                      console.log('Start studying topic:', selectedSharedTopic.topicId);
                      setIsDetailModalOpen(false);
                    }}
                  >
                    Bu Konuyu Çalış
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => setIsDetailModalOpen(false)}
                  >
                    Kapat
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}