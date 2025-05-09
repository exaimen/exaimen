import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import PublicFlashcardCard from "@/components/PublicFlashcardCard";
import PostCard from "@/components/social/PostCard";
import { useAppContext } from "@/context/AppContext";
import { type Flashcard, type Post, type User } from "@shared/schema";
import { Loader2, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";

export default function Explore() {
  const { topics, currentUser } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopicIds, setSelectedTopicIds] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState("posts");
  
  // Tüm paylaşımları getir
  const { 
    data: allPosts = [], 
    isLoading: isLoadingPosts 
  } = useQuery({
    queryKey: ["/api/posts"],
    enabled: activeTab === "posts",
  });
  
  // Halka açık kartları getir
  const { 
    data: publicFlashcards = [], 
    isLoading: isLoadingFlashcards 
  } = useQuery({
    queryKey: ["/api/flashcards", { public: true }],
    enabled: activeTab === "flashcards",
  });
  
  // Öne çıkan kullanıcıları getir
  const { 
    data: featuredUsers = [], 
    isLoading: isLoadingUsers 
  } = useQuery({
    queryKey: ["/api/users/featured"],
    enabled: activeTab === "people",
  });
  
  // Halka açık notları getir
  const { 
    data: publicNotes = [], 
    isLoading: isLoadingNotes 
  } = useQuery({
    queryKey: ["/api/notes/public"],
    enabled: activeTab === "notes",
  });
  
  // Arama ve konu filtreleme için filtreleme
  const filteredFlashcards = useMemo(() => {
    return (publicFlashcards as Flashcard[]).filter(flashcard => {
      const matchesSearch = searchQuery === "" || 
        flashcard.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        flashcard.answer.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTopic = selectedTopicIds.length === 0 || 
        selectedTopicIds.includes(flashcard.topicId);
      
      return matchesSearch && matchesTopic;
    });
  }, [publicFlashcards, searchQuery, selectedTopicIds]);
  
  // Filtrelenmiş paylaşımlar
  const filteredPosts = useMemo(() => {
    return (allPosts as Post[]).filter(post => {
      const matchesSearch = searchQuery === "" || 
        post.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Not: Paylaşımlarda konu filtresi daha sonra eklenebilir
      
      return matchesSearch;
    });
  }, [allPosts, searchQuery]);
  
  const toggleTopicSelection = (topicId: number) => {
    setSelectedTopicIds(prev => 
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };
  
  return (
    <div className="animate-fadeIn">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-heading font-bold text-gray-900">Keşfet</h1>
        <div className="relative w-full sm:w-auto">
          <Input
            type="text"
            placeholder="Arama yap..."
            className="w-full sm:w-64 pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Konular */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Popüler Konular</h2>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button
              key={topic.id}
              className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors`}
              style={{
                backgroundColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}10`,
                color: selectedTopicIds.includes(topic.id) ? 'white' : topic.color,
                borderColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}30`,
              }}
              onClick={() => toggleTopicSelection(topic.id)}
            >
              {topic.name}
            </button>
          ))}
        </div>
      </div>

      {/* Sekme İçerikleri */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="posts">Paylaşımlar</TabsTrigger>
          <TabsTrigger value="flashcards">Kartlar</TabsTrigger>
          <TabsTrigger value="notes">Notlar</TabsTrigger>
          <TabsTrigger value="people">Kişiler</TabsTrigger>
        </TabsList>
        
        {/* Paylaşımlar Sekmesi */}
        <TabsContent value="posts" className="mt-6">
          <div className="space-y-6">
            {isLoadingPosts ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredPosts.length > 0 ? (
              filteredPosts.map((post: Post & { user: User }) => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <div className="text-center py-20">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Gösterilecek paylaşım yok</h3>
                <p className="text-gray-500">
                  Arama kriterlerini değiştirin veya daha sonra tekrar deneyin.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
        
        {/* Kartlar Sekmesi */}
        <TabsContent value="flashcards" className="mt-6">
          <div className="space-y-6">
            {isLoadingFlashcards ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredFlashcards.length > 0 ? (
              filteredFlashcards.map((flashcard: Flashcard & { user?: User }) => {
                const topic = topics.find(t => t.id === flashcard.topicId) || { name: "Bilinmeyen", color: "#888888" };
                return (
                  <PublicFlashcardCard 
                    key={flashcard.id}
                    flashcard={flashcard}
                    username={flashcard.user?.displayName || flashcard.user?.username || "Kullanıcı"}
                    topic={topic}
                  />
                );
              })
            ) : (
              <div className="text-center py-20">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Gösterilecek kart bulunamadı</h3>
                <p className="text-gray-500">
                  Arama kriterlerini veya konu filtrelerini değiştirin.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
        
        {/* Notlar Sekmesi */}
        <TabsContent value="notes" className="mt-6">
          <div className="space-y-6">
            {isLoadingNotes ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="text-center py-20">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Yakında geliyor</h3>
                <p className="text-gray-500">
                  Kullanıcıların notları bu bölümde gösterilecek.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
        
        {/* Kişiler Sekmesi */}
        <TabsContent value="people" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingUsers ? (
              <div className="flex items-center justify-center py-10 col-span-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : featuredUsers.length > 0 ? (
              (featuredUsers as User[]).map((user) => (
                <div key={user.id} className="bg-white rounded-lg shadow-sm p-6 flex items-center space-x-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={user.avatarUrl || ""} alt={user.displayName || user.username} />
                    <AvatarFallback>
                      {user.displayName?.[0] || user.username?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <Link href={`/profile/${user.id}`}>
                      <h3 className="font-semibold text-lg hover:underline cursor-pointer">
                        {user.displayName || user.username}
                      </h3>
                    </Link>
                    {user.displayName && user.username && (
                      <p className="text-gray-500">@{user.username}</p>
                    )}
                    <div className="flex space-x-4 mt-2">
                      {/* Kullanıcı istatistikleri burada gösterilebilir */}
                      <span className="text-sm text-gray-500">10 kart</span>
                      <span className="text-sm text-gray-500">5 konu</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-20 col-span-3">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Gösterilecek kullanıcı yok</h3>
                <p className="text-gray-500">
                  Daha sonra tekrar deneyin.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
