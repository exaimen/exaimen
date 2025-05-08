import { useQuery, useMutation } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAppContext } from "@/context/AppContext";
import { Loader2, UserCheck, UserPlus } from "lucide-react";

interface ProfileHeaderProps {
  userId: number;
  isCurrentUser?: boolean;
}

export default function ProfileHeader({ userId, isCurrentUser = false }: ProfileHeaderProps) {
  const { toast } = useToast();
  const { currentUser } = useAppContext();
  
  // Fetch user data
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });
  
  // Fetch followers count
  const { data: followers = [], isLoading: isLoadingFollowers } = useQuery({
    queryKey: [`/api/followers/${userId}`],
    enabled: !!userId,
  });
  
  // Fetch following count
  const { data: following = [], isLoading: isLoadingFollowing } = useQuery({
    queryKey: [`/api/following/${userId}`],
    enabled: !!userId,
  });
  
  // Check if current user is following this profile
  const { data: followStatus, isLoading: isCheckingFollow } = useQuery({
    queryKey: [`/api/is-following/${userId}`],
    enabled: !!userId && !!currentUser && !isCurrentUser,
  });
  
  // Follow user mutation
  const followMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      const response = await apiRequest("POST", "/api/follow", {
        followerId: currentUser.id,
        followedId: userId
      });
      
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/followers/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/is-following/${userId}`] });
      
      toast({
        title: "Başarılı!",
        description: `${user?.displayName || user?.username} kullanıcısını takip etmeye başladınız.`,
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
  
  // Unfollow user mutation
  const unfollowMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      const response = await apiRequest("DELETE", `/api/unfollow/${userId}`, {});
      
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/followers/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/is-following/${userId}`] });
      
      toast({
        title: "Başarılı!",
        description: `${user?.displayName || user?.username} kullanıcısını takip etmeyi bıraktınız.`,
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
  
  const isLoading = isLoadingUser || isLoadingFollowers || isLoadingFollowing || isCheckingFollow;
  const isFollowing = followStatus?.isFollowing;
  
  const handleFollowAction = () => {
    if (isFollowing) {
      unfollowMutation.mutate();
    } else {
      followMutation.mutate();
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-6 mb-6">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <Avatar className="h-24 w-24 border-2 border-primary/20">
          <AvatarImage src={user?.avatarUrl || ""} alt={user?.displayName || user?.username} />
          <AvatarFallback className="text-xl">
            {user?.displayName?.[0] || user?.username?.[0] || "U"}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-2xl font-bold">{user?.displayName || user?.username}</h1>
          {user?.displayName && user?.username && (
            <p className="text-gray-500">@{user.username}</p>
          )}
          
          <div className="flex flex-wrap justify-center md:justify-start gap-6 mt-4">
            <div>
              <span className="font-semibold">{followers.length}</span>{" "}
              <span className="text-gray-500">Takipçi</span>
            </div>
            <div>
              <span className="font-semibold">{following.length}</span>{" "}
              <span className="text-gray-500">Takip Edilen</span>
            </div>
            <div>
              <span className="font-semibold">0</span>{" "}
              <span className="text-gray-500">Gönderiler</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 md:mt-0">
          {!isCurrentUser && (
            <Button
              onClick={handleFollowAction}
              variant={isFollowing ? "outline" : "default"}
              disabled={followMutation.isPending || unfollowMutation.isPending}
            >
              {followMutation.isPending || unfollowMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : isFollowing ? (
                <UserCheck className="mr-2 h-4 w-4" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              {isFollowing ? "Takip Ediliyor" : "Takip Et"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}