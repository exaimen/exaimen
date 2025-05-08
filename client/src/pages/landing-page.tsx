import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { MoveRight, BookOpen, BrainCircuit, Medal, Users } from "lucide-react";

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  
  const handleGetStarted = () => {
    if (isAuthenticated) {
      setLocation("/");
    } else {
      setLocation("/auth");
    }
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const featureVariant = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="container px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-8">
            <motion.div 
              className="space-y-6"
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              <div className="space-y-4">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
                  Exaimen ile Öğrenme Deneyiminizi Dönüştürün
                </h1>
                <p className="max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Akıllı öğrenme algoritmaları, interaktif çalışma modları ve zengin sosyal özellikleriyle öğrenme sürecinizi hızlandırın. 
                  Sınırsız konu organizasyonu ve detaylı analitiklerle başarıya ulaşın.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  onClick={handleGetStarted}
                  className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-6 text-lg font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                >
                  Hemen Başla <MoveRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setLocation("/features")}
                  className="inline-flex h-12 items-center justify-center rounded-md border border-input bg-background px-6 text-lg font-medium shadow-sm transition-colors hover:bg-muted/50 hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                >
                  Özellikleri Keşfet
                </Button>
              </div>
            </motion.div>
            <motion.div 
              className="flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="relative h-[400px] w-[400px] overflow-hidden rounded-lg shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-purple-600/80 opacity-90"></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-white">
                  <BookOpen className="h-20 w-20 mb-4" strokeWidth={1.5} />
                  <h3 className="text-2xl font-bold mb-2">Öğrenmenin Yeni Yolu</h3>
                  <p className="text-white/90">
                    Akıllı flashcardlar, kişiselleştirilmiş tekrar zamanlamaları ve detaylı istatistiklerle
                    öğrenmeyi daha etkili ve keyifli hale getirin.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container px-4 md:px-6">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Öne Çıkan Özellikler
            </h2>
            <p className="mt-4 text-muted-foreground">
              Exaimen'in sunduğu benzersiz özelliklerle öğrenme deneyiminizi bir üst seviyeye taşıyın
            </p>
          </motion.div>
          
          <motion.div 
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.div 
              className="flex flex-col items-center space-y-4 p-6 bg-background rounded-xl shadow-sm border border-border"
              variants={featureVariant}
            >
              <div className="p-3 bg-primary/10 rounded-full">
                <BrainCircuit className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold">Akıllı Tekrarlama Algoritması</h3>
              <p className="text-center text-muted-foreground">
                SM2 algoritması ile optimum zamanlarda, ihtiyacınız olan bilgileri tekrar edin ve kalıcı öğrenme sağlayın.
              </p>
            </motion.div>
            
            <motion.div 
              className="flex flex-col items-center space-y-4 p-6 bg-background rounded-xl shadow-sm border border-border"
              variants={featureVariant}
            >
              <div className="p-3 bg-primary/10 rounded-full">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold">Sosyal Etkileşim</h3>
              <p className="text-center text-muted-foreground">
                Başka kullanıcıların içeriklerini keşfedin, paylaşın, beğenin ve yorum yapın. Öğrenmeyi sosyal bir deneyime dönüştürün.
              </p>
            </motion.div>
            
            <motion.div 
              className="flex flex-col items-center space-y-4 p-6 bg-background rounded-xl shadow-sm border border-border"
              variants={featureVariant}
            >
              <div className="p-3 bg-primary/10 rounded-full">
                <Medal className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold">Oyunlaştırma</h3>
              <p className="text-center text-muted-foreground">
                Başarılarınızla rozetler kazanın, streakler oluşturun ve liderlik tablolarında yerinizi alın.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>
      
      {/* Call to Action */}
      <motion.section 
        className="py-20 bg-gradient-to-r from-primary/20 to-purple-600/20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <div className="container px-4 md:px-6 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl mb-6">
            Hemen Başlayın ve Fark Yaratın
          </h2>
          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed mb-8">
            Exaimen ile öğrenme hedeflerinize daha hızlı ulaşın. Kişiselleştirilmiş çalışma planları, akıllı tekrarlama 
            ve sosyal öğrenme özellikleriyle bilgiyi daha etkili öğrenin.
          </p>
          <Button
            onClick={handleGetStarted}
            size="lg"
            className="h-12 px-8 text-lg inline-flex items-center justify-center"
          >
            Ücretsiz Kaydol <MoveRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </motion.section>
      
      {/* Footer */}
      <footer className="border-t bg-muted/10 py-10">
        <div className="container px-4 md:px-6 flex flex-col items-center justify-center gap-4 text-center">
          <h2 className="text-2xl font-bold">exaimen</h2>
          <p className="text-muted-foreground">Akıllı öğrenme platformu</p>
          <p className="text-xs text-muted-foreground">© 2025 Exaimen. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
}