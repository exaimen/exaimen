import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAppContext } from "@/context/AppContext";
import { Link } from "wouter";
import { Heart, MessageCircle, Send, Share2, BookOpen, Eye } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { type Comment, type Post, type User } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface PostCardProps {
  post: Post & { user: User };
}

export default function PostCard({ post }: PostCardProps) {
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const { toast } = useToast();
  const { currentUser } = useAppContext();
  
  // Formatlanmış tarih
  const formattedDate = format(new Date(post.createdAt), "d MMMM yyyy, HH:mm", { locale: tr });
  
  // Yorumları getir
  const { data: comments = [], isLoading: isLoadingComments } = useQuery<(Comment & { user: User })[]>({
    queryKey: [`/api/comments/${post.id}`],
    enabled: showComments,
  });
  
  // Kullanıcının beğenip beğenmediğini kontrol et
  const [isLiked, setIsLiked] = useState(false);
  
  // API'den like durumunu al
  const { data: likeData } = useQuery({
    queryKey: [`/api/is-liked`, { contentType: "post", contentId: post.id }],
    enabled: !!currentUser,
    retry: false, // Hata durumunda yeniden deneme yapma
    refetchOnWindowFocus: false, // Pencere odaklanınca yeniden istek yapma
  });
  
  // likeData değiştiğinde isLiked state'ini güncelle
  useEffect(() => {
    if (likeData && typeof (likeData as any).isLiked === 'boolean') {
      setIsLiked((likeData as any).isLiked);
    }
  }, [likeData]);
  
  // Beğeni mutation
  const likeMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      const response = await apiRequest("POST", "/api/like", {
        contentType: "post",
        contentId: post.id
      });
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: [`/api/is-liked`, { contentType: "post", contentId: post.id }] 
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Beğeni kaldırma mutation
  const unlikeMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      const response = await apiRequest("DELETE", "/api/unlike", {
        contentType: "post",
        contentId: post.id
      });
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: [`/api/is-liked`, { contentType: "post", contentId: post.id }] 
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Yorum ekleme mutation
  const commentMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      if (!commentText.trim()) throw new Error("Yorum boş olamaz");
      
      const response = await apiRequest("POST", "/api/comments", {
        postId: post.id,
        content: commentText.trim()
      });
      
      return await response.json();
    },
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries({ queryKey: [`/api/comments/${post.id}`] });
      toast({
        title: "Başarılı!",
        description: "Yorumunuz eklendi.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  const toggleLike = () => {
    if (isLiked) {
      unlikeMutation.mutate();
      // Optimistic update - beğeniyi hemen kaldır
      setIsLiked(false);
    } else {
      likeMutation.mutate();
      // Optimistic update - hemen beğeni ekle
      setIsLiked(true);
    }
  };
  
  const toggleComments = () => {
    setShowComments(!showComments);
  };
  
  return (
    <Card className="mb-6">
      <CardHeader className="p-4 pb-0">
        <div className="flex items-center space-x-4">
          <Link href={`/profile/${post.userId}`}>
            <Avatar className="cursor-pointer">
              <AvatarImage src={post.user.avatarUrl || ""} alt={post.user.displayName || post.user.username} />
              <AvatarFallback>
                {post.user.displayName?.[0] || post.user.username?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
          </Link>
          
          <div className="flex-1">
            <Link href={`/profile/${post.userId}`}>
              <h3 className="font-semibold hover:underline cursor-pointer">
                {post.user.displayName || post.user.username}
              </h3>
            </Link>
            <p className="text-xs text-gray-500">{formattedDate}</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        {/* Post içeriği */}
        <div className="prose prose-sm max-w-none">
          <p>{post.content}</p>
        </div>
        
        {/* Varsa resim */}
        {post.imageUrl && (
          <div className="mt-3 rounded-md overflow-hidden">
            <img 
              src={post.imageUrl} 
              alt="Post görseli" 
              className="w-full object-contain max-h-96 bg-gray-50"
              onError={(e) => {
                // Görsel yüklenemezse hata mesajı göster
                const target = e.target as HTMLImageElement;
                console.error("Görsel yüklenemedi:", target.src);
                target.onerror = null; // Sonsuz döngüye girmemek için
                target.src = ""; // Boş görsel
                target.alt = "Görsel yüklenemedi";
                target.style.height = "100px"; 
                target.style.display = "flex";
                target.style.alignItems = "center";
                target.style.justifyContent = "center";
                target.style.backgroundColor = "#f5f5f5";
                target.style.color = "#666";
                target.style.fontSize = "14px";
                target.style.padding = "20px";
                target.style.textAlign = "center";
                target.style.borderRadius = "4px";
              }}
            />
          </div>
        )}
        
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <div>
            <span>{post.likeCount || 0} beğeni</span>
          </div>
          <div>
            <span onClick={toggleComments} className="cursor-pointer">
              {post.commentCount || 0} yorum
            </span>
          </div>
        </div>
        
        <Separator className="my-4" />
        
        <div className="flex items-center justify-around">
          <Button
            variant="ghost"
            size="sm"
            className={`flex-1 ${isLiked ? 'text-red-500' : ''}`}
            onClick={toggleLike}
            disabled={likeMutation.isPending || unlikeMutation.isPending}
          >
            <Heart className={`mr-2 h-4 w-4 ${isLiked ? 'fill-red-500' : ''}`} />
            Beğen
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={toggleComments}
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            Yorum Yap
          </Button>
          
          {/* Paylaşılan konu için detay ve çalış butonları */}
          {(post.type === "topic_share" || post.type === "shared_topic") && post.contentReferenceId && (
            <>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex-1 text-blue-600 hover:text-blue-700">
                    <Eye className="mr-2 h-4 w-4" />
                    Detay
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>{post.title}</DialogTitle>
                  </DialogHeader>
                  <div className="py-4">
                    <p className="text-gray-700 mb-4">{post.content}</p>
                    {post.imageUrl && (
                      <img 
                        src={post.imageUrl} 
                        alt="Konu görseli" 
                        className="w-full max-h-48 object-cover rounded-lg mb-4"
                      />
                    )}
                    <div className="flex justify-center">
                      <Link href={`/flashcards?topicId=${post.contentReferenceId}`}>
                        <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                          <BookOpen className="mr-2 h-4 w-4" />
                          Bu Konuyu Çalış
                        </Button>
                      </Link>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Link href={`/flashcards?topicId=${post.contentReferenceId}`}>
                <Button variant="ghost" size="sm" className="flex-1 text-green-600 hover:text-green-700">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Çalış
                </Button>
              </Link>
            </>
          )}
          
          <Button variant="ghost" size="sm" className="flex-1">
            <Share2 className="mr-2 h-4 w-4" />
            Paylaş
          </Button>
        </div>
      </CardContent>
      
      {showComments && (
        <CardFooter className="p-4 pt-0 flex flex-col">
          <Separator className="my-4" />
          
          {/* Yorum ekleme */}
          <div className="flex gap-3 w-full mb-4">
            <Avatar className="h-8 w-8">
              <AvatarImage 
                src={currentUser?.avatarUrl || ""} 
                alt={currentUser?.displayName || currentUser?.username} 
              />
              <AvatarFallback>
                {currentUser?.displayName?.[0] || currentUser?.username?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 flex flex-col gap-2">
              <Textarea
                placeholder="Yorumunuzu yazın..."
                className="resize-none text-sm"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              
              <div className="flex justify-end">
                <Button 
                  size="sm" 
                  onClick={() => commentMutation.mutate()}
                  disabled={commentMutation.isPending || !commentText.trim()}
                >
                  {commentMutation.isPending ? "Gönderiliyor..." : "Gönder"}
                </Button>
              </div>
            </div>
          </div>
          
          {/* Yorumlar */}
          <div className="space-y-4 w-full">
            {isLoadingComments ? (
              <div className="text-center py-4">
                <p className="text-gray-500">Yorumlar yükleniyor...</p>
              </div>
            ) : comments.length > 0 ? (
              comments.map((comment: Comment & { user: User }) => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage 
                      src={comment.user.avatarUrl || ""} 
                      alt={comment.user.displayName || comment.user.username} 
                    />
                    <AvatarFallback>
                      {comment.user.displayName?.[0] || comment.user.username?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <Link href={`/profile/${comment.userId}`}>
                          <h4 className="font-semibold text-sm hover:underline">
                            {comment.user.displayName || comment.user.username}
                          </h4>
                        </Link>
                        
                        <span className="text-xs text-gray-500">
                          {format(new Date(comment.createdAt), "d MMM", { locale: tr })}
                        </span>
                      </div>
                      
                      <p className="text-sm mt-1">{comment.content}</p>
                    </div>
                    
                    <div className="flex gap-4 ml-3 mt-1 text-xs text-gray-500">
                      <span 
                        className="cursor-pointer hover:text-gray-700"
                        onClick={() => {/* TODO: Beğeni işlevi */}}
                      >
                        Beğen
                      </span>
                      <span className="cursor-pointer hover:text-gray-700">Yanıtla</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500">Henüz yorum yapılmamış.</p>
              </div>
            )}
          </div>
        </CardFooter>
      )}
    </Card>
  );
}