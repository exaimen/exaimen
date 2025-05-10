import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import PublicFlashcardCard from "@/components/PublicFlashcardCard";
import PostCard from "@/components/social/PostCard";
import { useAppContext } from "@/context/AppContext";
import { type Flashcard, type Post, type User, type Topic } from "@shared/schema";
import { Loader2, Search, ChevronRight, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge"; 

interface TopicNode {
  id: number;
  name: string;
  color: string;
  parentId: number | null;
  path: string;
  children: TopicNode[];
}

export default function Explore() {
  const { topics: allTopics, currentUser, activeTopics } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopicIds, setSelectedTopicIds] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [expandedTopics, setExpandedTopics] = useState<number[]>([]);
  const [organizedTopics, setOrganizedTopics] = useState<TopicNode[]>([]);
  
  // Kullanıcıya ait ve daha önce eklenmeyen veya silinmeyen konuları filtrele
  const userTopics = useMemo(() => {
    if (!currentUser) return [];
    
    // Aktif kullanıcıya ait konuları al
    const userOwnedTopics = allTopics.filter(topic => topic.userId === currentUser.id);
    
    // Kullanıcının zaten eklediği konuların ID'lerini topla
    const activeTopicIds = new Set(activeTopics.map(t => t.id));
    
    // Sadece zaten eklenmeyen veya silinmeyen konuları dahil et
    return userOwnedTopics.filter(topic => !activeTopicIds.has(topic.id));
  }, [currentUser, allTopics, activeTopics]);
  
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
  
  // Konuları hiyerarşik olarak organize et
  useEffect(() => {
    if (userTopics.length === 0) return;
    
    const buildTopicTree = () => {
      // Konuları ID'ye göre hızlı erişim için map oluştur
      const topicMap = new Map<number, TopicNode>();
      
      // Tüm konuları önce düz bir listeye dönüştür
      userTopics.forEach(topic => {
        topicMap.set(topic.id, {
          id: topic.id,
          name: topic.name,
          color: topic.color,
          parentId: topic.parentId,
          path: topic.path || topic.name, // path null ise name kullan
          children: []
        });
      });
      
      // Kök düğümleri ve alt düğümleri organize et
      const rootNodes: TopicNode[] = [];
      
      topicMap.forEach(topic => {
        if (topic.parentId === null) {
          // Bu bir ana konudur
          rootNodes.push(topic);
        } else {
          // Bu bir alt konudur
          const parent = topicMap.get(topic.parentId);
          if (parent) {
            parent.children.push(topic);
          }
        }
      });
      
      // Konuları isimlerine göre alfabetik olarak sırala
      const sortNodesByName = (nodes: TopicNode[]) => {
        nodes.sort((a, b) => a.name.localeCompare(b.name));
        nodes.forEach(node => {
          if (node.children.length > 0) {
            sortNodesByName(node.children);
          }
        });
      };
      
      sortNodesByName(rootNodes);
      return rootNodes;
    };
    
    setOrganizedTopics(buildTopicTree());
  }, [userTopics]);
  
  // Topic tıklama olayı - genişletme/daraltma
  const toggleTopicExpansion = (topicId: number) => {
    setExpandedTopics(prev => 
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };
  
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
        (post.content && post.content.toLowerCase().includes(searchQuery.toLowerCase()));
      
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
  
  // Alt konuları da dahil olmak üzere tüm seçilen konuları hesapla
  const getAllChildTopicIds = (topicId: number): number[] => {
    const result: number[] = [topicId];
    
    const findChildren = (id: number) => {
      userTopics.forEach(topic => {
        if (topic.parentId === id) {
          result.push(topic.id);
          findChildren(topic.id);
        }
      });
    };
    
    findChildren(topicId);
    return result;
  };
  
  // Toplu konu seçimi - bir ana konu seçildiğinde tüm alt konuları da seç
  const toggleTopicWithChildren = (topicId: number) => {
    const allIds = getAllChildTopicIds(topicId);
    
    if (selectedTopicIds.includes(topicId)) {
      // Konu ve tüm alt konularını kaldır
      setSelectedTopicIds(prev => 
        prev.filter(id => !allIds.includes(id))
      );
    } else {
      // Konu ve tüm alt konularını ekle
      setSelectedTopicIds(prev => {
        const newSelection = [...prev];
        allIds.forEach(id => {
          if (!newSelection.includes(id)) {
            newSelection.push(id);
          }
        });
        return newSelection;
      });
    }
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

      {/* Konular (Hiyerarşik gösterim) */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Konular</h2>
        
        {organizedTopics.length === 0 ? (
          <div className="text-gray-500 text-sm">Henüz konu bulunmuyor.</div>
        ) : (
          <div className="flex flex-col gap-2 pl-2">
            {organizedTopics.map((topic) => (
              <div key={topic.id} className="topic-tree">
                {/* Ana Konu Başlığı */}
                <div className="flex items-center mb-2">
                  <button
                    className="p-1 text-gray-500 hover:text-gray-900"
                    onClick={() => toggleTopicExpansion(topic.id)}
                  >
                    {topic.children.length > 0 ? (
                      expandedTopics.includes(topic.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )
                    ) : (
                      <div className="w-4" />
                    )}
                  </button>
                  
                  <button
                    className={`ml-1 px-4 py-2 rounded-full border text-sm font-medium transition-colors flex items-center`}
                    style={{
                      backgroundColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}10`,
                      color: selectedTopicIds.includes(topic.id) ? 'white' : topic.color,
                      borderColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}30`,
                    }}
                    onClick={() => toggleTopicWithChildren(topic.id)}
                  >
                    {topic.name}
                    {topic.children.length > 0 && (
                      <Badge 
                        variant="secondary" 
                        className="ml-2 text-xs" 
                        style={{ backgroundColor: selectedTopicIds.includes(topic.id) ? 'rgba(255,255,255,0.2)' : `${topic.color}20` }}
                      >
                        {topic.children.length}
                      </Badge>
                    )}
                  </button>
                </div>
                
                {/* Alt Konular (genişletildiğinde göster) */}
                {expandedTopics.includes(topic.id) && topic.children.length > 0 && (
                  <div className="pl-8 mt-1 mb-2 space-y-2">
                    {topic.children.map((child) => (
                      <div key={child.id} className="flex items-center">
                        <button
                          className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors`}
                          style={{
                            backgroundColor: selectedTopicIds.includes(child.id) ? child.color : `${child.color}10`,
                            color: selectedTopicIds.includes(child.id) ? 'white' : child.color,
                            borderColor: selectedTopicIds.includes(child.id) ? child.color : `${child.color}30`,
                          }}
                          onClick={() => toggleTopicSelection(child.id)}
                        >
                          {child.name}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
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
              filteredPosts.map((post) => (
                <PostCard key={post.id} post={post as any} />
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
              filteredFlashcards.map((flashcard) => {
                const topic = userTopics.find(t => t.id === flashcard.topicId) || { name: "Bilinmeyen", color: "#888888" };
                return (
                  <PublicFlashcardCard 
                    key={flashcard.id}
                    flashcard={flashcard as any}
                    username={"Kullanıcı"} // Basitleştirilmiş çözüm
                    topic={topic as any}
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
            ) : featuredUsers && (featuredUsers as any[]).length > 0 ? (
              (featuredUsers as any[]).map((user) => (
                <div key={user.id} className="bg-white rounded-lg shadow-sm p-6 flex items-center space-x-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={user.avatarUrl || ""} alt={user.displayName || user.username || "Kullanıcı"} />
                    <AvatarFallback>
                      {(user.displayName && user.displayName[0]) || (user.username && user.username[0]) || "U"}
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
