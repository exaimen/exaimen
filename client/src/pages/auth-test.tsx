import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function AuthTest() {
  const { user, isLoading, isAuthenticated, loginMutation, logoutMutation } = useAuth();
  const [localUser, setLocalUser] = useState<string | null>(null);
  
  // LocalStorage'dan kullanıcı bilgilerini al
  useEffect(() => {
    const storedUser = localStorage.getItem('exaimen_user');
    setLocalUser(storedUser);
  }, []);
  
  const handleTestLogin = () => {
    loginMutation.mutate({
      username: "demo",
      password: "demo123"
    });
  };
  
  const handleTestLogout = () => {
    logoutMutation.mutate();
  };
  
  const clearLocalStorage = () => {
    localStorage.removeItem('exaimen_user');
    setLocalUser(null);
    window.location.reload();
  };
  
  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-6">Kimlik Doğrulama Test Sayfası</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>React Query Auth Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="font-semibold">Kimlik doğrulandı mı?</p>
                  <p>{isAuthenticated ? "Evet" : "Hayır"}</p>
                </div>
                
                <div>
                  <p className="font-semibold">Kullanıcı:</p>
                  <pre className="bg-muted p-2 rounded text-xs overflow-auto max-h-40">
                    {JSON.stringify(user, null, 2)}
                  </pre>
                </div>
                
                <div className="flex space-x-4">
                  <Button onClick={handleTestLogin} disabled={isAuthenticated}>
                    Test Giriş
                  </Button>
                  <Button onClick={handleTestLogout} disabled={!isAuthenticated} variant="destructive">
                    Test Çıkış
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>LocalStorage Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="font-semibold">LocalStorage'da kullanıcı var mı?</p>
                <p>{localUser ? "Evet" : "Hayır"}</p>
              </div>
              
              {localUser && (
                <div>
                  <p className="font-semibold">LocalStorage'daki kullanıcı:</p>
                  <pre className="bg-muted p-2 rounded text-xs overflow-auto max-h-40">
                    {localUser}
                  </pre>
                </div>
              )}
              
              <Button onClick={clearLocalStorage} disabled={!localUser} variant="destructive">
                LocalStorage'ı Temizle
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Sayfa Yenileme Testi</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              Sayfayı yeniledikten sonra oturum durumunuzun korunup korunmadığını test edin.
              LocalStorage entegrasyonu ile, API sunucusu bağlantısı kesilse bile oturumunuz açık kalacaktır.
            </p>
            <Button onClick={() => window.location.reload()}>
              Sayfayı Yenile
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}