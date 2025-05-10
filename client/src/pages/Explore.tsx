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
  
  // Kullanıcıya ait ve görüntülenmeyen konuları filtrele
  const userTopics = useMemo(() => {
    if (!currentUser) return [];
    
    // Tüm kullanıcıya ait konuları al
    const availableTopics = allTopics.filter(topic => topic.userId === currentUser.id);
    
    // Keşfet sayfası için - tüm konuları göster, zaten eklenen/silinen konuları filtreleme YAPMA
    // Not: Kullanıcının tüm konularını göstermek istiyoruz çünkü "keşfet" sayfasında
    // kullanıcı tüm konularını görebilmeli
    
    return availableTopics;
  }, [currentUser, allTopics]);
  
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
    data: featuredUsers = [] as User[], 
    isLoading: isLoadingUsers 
  } = useQuery<User[]>({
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
  
  // Alt konu işleme fonksiyonu
  const renderChildTopics = (children: TopicNode[]) => {
    return children.map((child) => (
      <div key={child.id} className="mb-2">
        <div className="flex items-center">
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
        
        {child.children.length > 0 && (
          <div className="pl-4 border-l border-gray-200 ml-2 mt-2">
            {renderChildTopics(child.children)}
          </div>
        )}
      </div>
    ));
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

      {/* Konular (Yatay Ana Konular) */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Ana Konular</h2>
        
        {organizedTopics.length === 0 ? (
          <div className="text-gray-500 text-sm">Henüz konu bulunmuyor.</div>
        ) : (
          <>
            {/* Ana Konular - Yatay Düzen */}
            <div className="flex flex-wrap gap-4 overflow-x-auto pb-4 mb-6">
              {organizedTopics.map((topic) => (
                <div 
                  key={topic.id} 
                  className="flex-shrink-0 min-w-[180px] max-w-[240px] bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  <div className="flex items-center mb-3">
                    <div 
                      className="h-10 w-10 rounded-md flex items-center justify-center"
                      style={{ backgroundColor: topic.color }}
                    >
                      <i className="ri-folder-fill text-white text-xl"></i>
                    </div>
                    <div className="ml-2">
                      <h3 className="font-medium text-gray-900 truncate max-w-[120px]">{topic.name}</h3>
                      <div className="mt-1 text-xs text-gray-500 truncate max-w-[150px]">
                        {topic.path || `Ana Konular/${topic.name}`}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {topic.children.length} alt konu
                    </span>
                    
                    <button
                      className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors`}
                      style={{
                        backgroundColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}10`,
                        color: selectedTopicIds.includes(topic.id) ? 'white' : topic.color,
                        borderColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}30`,
                      }}
                      onClick={() => toggleTopicWithChildren(topic.id)}
                    >
                      {selectedTopicIds.includes(topic.id) ? "Seçili" : "Seç"}
                    </button>
                  </div>
                  
                  {/* Genişletme düğmesi - Ana konu kartı içinde */}
                  <button
                    className="w-full mt-3 p-1 text-xs text-gray-500 hover:text-gray-700 flex items-center justify-center border border-gray-100 rounded"
                    onClick={() => toggleTopicExpansion(topic.id)}
                  >
                    {expandedTopics.includes(topic.id) ? (
                      <>Daralt <ChevronDown className="h-3 w-3 ml-1" /></>
                    ) : (
                      <>Genişlet <ChevronRight className="h-3 w-3 ml-1" /></>
                    )}
                  </button>
                </div>
              ))}
            </div>
            
            {/* Alt Konular - Hiyerarşik Gösterim */}
            <h2 className="text-lg font-medium text-gray-900 mb-4">Alt Konular</h2>
            <div className="flex flex-col gap-2 pl-2">
              {organizedTopics.map((topic) => (
                expandedTopics.includes(topic.id) && topic.children.length > 0 && (
                  <div key={`expanded-${topic.id}`} className="topic-tree mb-4">
                    <div className="flex items-center mb-2">
                      <div 
                        className="h-3 w-3 rounded-sm mr-2"
                        style={{ backgroundColor: topic.color }}
                      />
                      <div className="text-sm font-medium text-gray-700">
                        <span>{topic.name}</span>
                        <span className="ml-2 text-xs text-gray-500">
                          ({topic.path || `Ana Konular/${topic.name}`})
                        </span>
                      </div>
                    </div>
                    <div className="pl-8 mt-1 mb-2 space-y-2">
                      {topic.children.map((child) => (
                        <div key={child.id} className="mb-3">
                          <div className="flex items-center">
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
                            
                            {/* Genişletme düğmesi (alt konunun alt konuları varsa) */}
                            {child.children.length > 0 && (
                              <button
                                className="ml-2 p-1 text-xs text-gray-500 hover:text-gray-700 rounded-full"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleTopicExpansion(child.id);
                                }}
                              >
                                {expandedTopics.includes(child.id) ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                              </button>
                            )}
                          </div>
                          
                          {/* Alt konunun alt konuları (genişletilmişse) */}
                          {expandedTopics.includes(child.id) && child.children.length > 0 && (
                            <div className="pl-6 border-l border-gray-200 ml-3 mt-2 space-y-2">
                              {child.children.map(subChild => (
                                <div key={subChild.id} className="flex items-start">
                                  <div 
                                    className="h-2 w-2 rounded-full mr-2 mt-1.5"
                                    style={{ backgroundColor: subChild.color }}
                                  />
                                  <div className="flex flex-col">
                                    <button
                                      className={`px-2 py-1 text-xs font-medium transition-colors border-b`}
                                      style={{
                                        borderColor: selectedTopicIds.includes(subChild.id) ? subChild.color : 'transparent',
                                        color: selectedTopicIds.includes(subChild.id) ? subChild.color : 'inherit',
                                      }}
                                      onClick={() => toggleTopicSelection(subChild.id)}
                                    >
                                      {subChild.name}
                                    </button>
                                    <span className="text-[10px] text-gray-400 ml-1 mt-0.5 max-w-[180px] truncate">
                                      {subChild.path}
                                    </span>
                                  </div>
                                  
                                  {/* 3. seviye genişletme düğmesi */}
                                  {subChild.children.length > 0 && (
                                    <button
                                      className="ml-1 p-1 text-xs text-gray-500 hover:text-gray-700 rounded-full"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleTopicExpansion(subChild.id);
                                      }}
                                    >
                                      {expandedTopics.includes(subChild.id) ? (
                                        <ChevronDown className="h-2 w-2" />
                                      ) : (
                                        <ChevronRight className="h-2 w-2" />
                                      )}
                                    </button>
                                  )}
                                  
                                  {/* 4. seviye (ve daha derin) alt konular */}
                                  {expandedTopics.includes(subChild.id) && subChild.children.length > 0 && (
                                    <div className="pl-4 border-l border-dotted border-gray-200 ml-2 mt-1 mb-1">
                                      {subChild.children.map(grandChild => (
                                        <div key={grandChild.id} className="flex flex-col py-1">
                                          <div className="flex items-center">
                                            <div 
                                              className="h-1 w-1 rounded-full mr-1 mt-1"
                                              style={{ backgroundColor: grandChild.color }}
                                            />
                                            <button
                                              className={`px-1 text-xs transition-colors`}
                                              style={{
                                                color: selectedTopicIds.includes(grandChild.id) ? grandChild.color : 'inherit',
                                                fontWeight: selectedTopicIds.includes(grandChild.id) ? 'bold' : 'normal',
                                              }}
                                              onClick={() => toggleTopicSelection(grandChild.id)}
                                            >
                                              {grandChild.name}
                                            </button>
                                          </div>
                                          {grandChild.path && (
                                            <div className="text-[9px] text-gray-400 ml-2 mt-0.5 max-w-[150px] truncate">
                                              {grandChild.path}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          </>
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
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-gray-50 animate-pulse rounded-lg h-24"></div>
              ))
            ) : featuredUsers.length > 0 ? (
              featuredUsers.map((user) => (
                <div key={user.id} className="flex items-start p-4 rounded-lg border bg-background">
                  <Avatar className="mr-4 h-12 w-12">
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