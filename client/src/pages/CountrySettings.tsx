import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAppContext } from "@/context/AppContext";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Check, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";

type Country = {
  id: number;
  code: string;
  name: string;
  flagUrl: string;
  flag?: string;
};

// Ülke kodu ile bayrak emoji'si oluştur
const getFlagEmoji = (countryCode: string) => {
  if (!countryCode) return "";
  
  // Ülke kodları için bayrak emoji'leri
  const flagMap: Record<string, string> = {
    'TR': '🇹🇷',
    'AZ': '🇦🇿',
    'US': '🇺🇸',
    'GB': '🇬🇧',
    'DE': '🇩🇪',
    'FR': '🇫🇷',
    'IT': '🇮🇹',
    'ES': '🇪🇸',
    'RU': '🇷🇺',
    'CN': '🇨🇳',
    'JP': '🇯🇵',
    'KR': '🇰🇷',
    'SA': '🇸🇦',
    'IR': '🇮🇷',
  };
  
  return flagMap[countryCode] || countryCode;
};

type UserCountry = {
  userId: number;
  countryId: number;
  isPrimary: boolean;
};

export default function CountrySettings() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { currentUser } = useAppContext();
  const { user } = useAuth(); // Auth context'den kullanıcıyı al
  const [selectedCountries, setSelectedCountries] = useState<number[]>([]);
  const [primaryCountryId, setPrimaryCountryId] = useState<number | null>(null);
  
  // Tüm ülkeleri getir
  const { data: countries = [], isLoading: isLoadingCountries } = useQuery<Country[]>({
    queryKey: ["/api/countries"],
  });
  
  // Kullanıcının seçtiği ülkeleri getir
  const { data: userCountries = [], isLoading: isLoadingUserCountries } = useQuery<UserCountry[]>({
    queryKey: [`/api/user-countries/${user?.id}`],
    enabled: !!user?.id,
  });
  
  // Kullanıcının zaten seçmiş olduğu ülkeleri state'e yükle
  useEffect(() => {
    if (userCountries.length > 0) {
      const countryIds = userCountries.map(uc => uc.countryId);
      setSelectedCountries(countryIds);
      
      const primary = userCountries.find(uc => uc.isPrimary);
      if (primary) {
        setPrimaryCountryId(primary.countryId);
      }
    }
  }, [userCountries]);
  
  // Ülke seçimi değiştirme
  const handleCountryToggle = (countryId: number) => {
    setSelectedCountries(prev => {
      if (prev.includes(countryId)) {
        // Ana ülke seçimini kaldırıyorsak, ana ülke ID'sini null yap
        if (countryId === primaryCountryId) {
          setPrimaryCountryId(null);
        }
        return prev.filter(id => id !== countryId);
      } else {
        // İlk ülke seçimiyse, ana ülke olarak ayarla
        if (prev.length === 0) {
          setPrimaryCountryId(countryId);
        }
        return [...prev, countryId];
      }
    });
  };
  
  // Ana ülkeyi değiştirme
  const handlePrimaryChange = (countryId: number) => {
    setPrimaryCountryId(countryId);
  };
  
  // Kullanıcı ülke tercihlerini kaydetme
  const saveUserCountriesMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Oturum açmanız gerekiyor");
      
      // Ülkeleri bul
      const countryObjects = selectedCountries.map(countryCode => {
        // Ülkeyi mevcut ülke listesinden bul
        const country = countries.find(c => c.id === countryCode);
        return { 
          value: country?.code || String(countryCode), 
          label: country?.name || String(countryCode), 
          flag: country?.flagUrl || ""
        };
      });
      
      // Ülke verilerini API'nin beklediği formatta oluştur
      const payload = {
        userId: user.id,
        countries: countryObjects
      };
      
      console.log("Gönderilen ülke verileri:", payload);
      
      const response = await apiRequest("POST", "/api/user-countries", payload);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/user-countries/${user?.id}`] });
      
      toast({
        title: "Başarılı!",
        description: "Ülke tercihleriniz kaydedildi.",
      });
      
      // Profile sayfasına geri dön
      navigate("/profile");
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Form gönderimi
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedCountries.length === 0) {
      toast({
        title: "Hata",
        description: "En az bir ülke seçmelisiniz.",
        variant: "destructive",
      });
      return;
    }
    
    if (selectedCountries.length > 0 && !primaryCountryId) {
      // Eğer ana ülke seçilmediyse, ilk seçili ülkeyi ana ülke yap
      setPrimaryCountryId(selectedCountries[0]);
      saveUserCountriesMutation.mutate();
    } else {
      saveUserCountriesMutation.mutate();
    }
  };
  
  const isLoading = isLoadingCountries || isLoadingUserCountries;
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="container max-w-2xl py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate("/profile")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Ülke Ayarları</h1>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            <span>Ülke Seçimi</span>
          </CardTitle>
          <CardDescription>
            Takip etmek istediğiniz ülkelerdeki eğitim içeriklerini seçin. 
            Birden fazla ülke seçebilirsiniz. Ana ülke olarak seçtiğiniz ülkenin 
            içerikleri öncelikli olarak gösterilecektir.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit}>
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-2">
                {countries.map((country) => (
                  <div key={country.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <Checkbox 
                        id={`country-${country.id}`}
                        checked={selectedCountries.includes(country.id)}
                        onCheckedChange={() => handleCountryToggle(country.id)}
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getFlagEmoji(country.code)}</span>
                        <label 
                          htmlFor={`country-${country.id}`}
                          className="text-sm font-medium leading-none cursor-pointer"
                        >
                          {country.name}
                        </label>
                      </div>
                    </div>
                    
                    {selectedCountries.includes(country.id) && (
                      <Button
                        type="button"
                        variant={primaryCountryId === country.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePrimaryChange(country.id)}
                      >
                        {primaryCountryId === country.id && <Check className="h-4 w-4 mr-1" />}
                        Ana Ülke
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            <Separator className="my-4" />
            
            <div className="flex justify-end">
              <Button 
                type="submit" 
                disabled={saveUserCountriesMutation.isPending}
              >
                {saveUserCountriesMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Kaydediliyor...
                  </>
                ) : (
                  "Kaydet"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}