import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import { 
  MoveRight, 
  BookOpen, 
  BrainCircuit, 
  Users, 
  Clock, 
  Share2, 
  LineChart,
  Zap
} from "lucide-react";

export default function LandingPage() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  
  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/");
    } else {
      navigate("/auth");
    }
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="text-3xl font-bold">
          <span className="bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
            exaimen
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button 
            variant="ghost" 
            onClick={() => navigate("/auth")}
            className="mr-2"
          >
            Giriş Yap
          </Button>
          <Button onClick={() => navigate("/auth")}>
            Kayıt Ol
          </Button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20">
          <motion.div 
            className="max-w-3xl mx-auto text-center"
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            <motion.h1 
              className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
              variants={fadeIn}
            >
              <span className="bg-gradient-to-r from-primary to-purple-600 text-transparent bg-clip-text">
                Akıllı Öğrenme Deneyimi
              </span>
            </motion.h1>
            
            <motion.p 
              className="text-xl md:text-2xl text-muted-foreground mb-8"
              variants={fadeIn}
            >
              Tekrar zamanlamalı, yapay zeka destekli, sosyal öğrenme platformu.
            </motion.p>
            
            <motion.div variants={fadeIn}>
              <Button 
                size="lg" 
                onClick={handleGetStarted}
                className="text-lg px-8 py-6 rounded-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-md transition-all hover:shadow-lg"
              >
                Hemen Başlayın <MoveRight className="ml-2" />
              </Button>
            </motion.div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="bg-gradient-to-b from-muted/30 to-muted/50 py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeIn}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Neden exaimen?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                exaimen, öğrenmeyi daha etkili ve keyifli hale getiren özelliklerle doludur.
              </p>
            </motion.div>

            <motion.div 
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={staggerContainer}
            >
              <motion.div 
                className="bg-background/80 backdrop-blur-sm p-8 rounded-xl shadow-sm border border-border/50 hover:border-primary/20 transition-colors"
                variants={item}
              >
                <BookOpen className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Akıllı Tekrarlama</h3>
                <p className="text-muted-foreground">
                  Yapay zeka destekli spaced repetition sistemi, bilgileri uzun vadeli hafızanıza 
                  aktarmanıza yardımcı olur.
                </p>
              </motion.div>

              <motion.div 
                className="bg-background/80 backdrop-blur-sm p-8 rounded-xl shadow-sm border border-border/50 hover:border-primary/20 transition-colors"
                variants={item}
              >
                <BrainCircuit className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Sınırsız Organizasyon</h3>
                <p className="text-muted-foreground">
                  İstediğiniz derinlikte konu başlıkları oluşturarak içeriklerinizi düzenli tutun.
                </p>
              </motion.div>

              <motion.div 
                className="bg-background/80 backdrop-blur-sm p-8 rounded-xl shadow-sm border border-border/50 hover:border-primary/20 transition-colors"
                variants={item}
              >
                <Users className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Sosyal Öğrenme</h3>
                <p className="text-muted-foreground">
                  Diğer öğrencilerle kartlarınızı paylaşın, beğenin ve koleksiyonunuza ekleyin.
                </p>
              </motion.div>

              <motion.div 
                className="bg-background/80 backdrop-blur-sm p-8 rounded-xl shadow-sm border border-border/50 hover:border-primary/20 transition-colors"
                variants={item}
              >
                <Clock className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Odak Modu</h3>
                <p className="text-muted-foreground">
                  Pomodoro tekniği ile çalışma sürenizi yönetin ve konsantrasyonunuzu artırın.
                </p>
              </motion.div>

              <motion.div 
                className="bg-background/80 backdrop-blur-sm p-8 rounded-xl shadow-sm border border-border/50 hover:border-primary/20 transition-colors"
                variants={item}
              >
                <Share2 className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Kolay Paylaşım</h3>
                <p className="text-muted-foreground">
                  Öğrenme malzemelerinizi arkadaşlarınızla tek tıkla paylaşın.
                </p>
              </motion.div>

              <motion.div 
                className="bg-background/80 backdrop-blur-sm p-8 rounded-xl shadow-sm border border-border/50 hover:border-primary/20 transition-colors"
                variants={item}
              >
                <LineChart className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">Detaylı İstatistikler</h3>
                <p className="text-muted-foreground">
                  İlerlemenizi takip edin ve öğrenme alışkanlıklarınızı analiz edin.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeIn}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Nasıl Çalışır?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Üç basit adımda etkili öğrenme deneyimine başlayın.
              </p>
            </motion.div>

            <motion.div 
              className="grid md:grid-cols-3 gap-12"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={staggerContainer}
            >
              <motion.div className="text-center" variants={item}>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
                  <span className="text-2xl font-bold">1</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Kartlar Oluşturun</h3>
                <p className="text-muted-foreground">
                  Öğrenmek istediğiniz konularda soru-cevap kartları hazırlayın veya hazır kartları keşfedin.
                </p>
              </motion.div>

              <motion.div className="text-center" variants={item}>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
                  <span className="text-2xl font-bold">2</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Çalışın</h3>
                <p className="text-muted-foreground">
                  Akıllı algoritma ile size özel olarak planlanan çalışma oturumlarını tamamlayın.
                </p>
              </motion.div>

              <motion.div className="text-center" variants={item}>
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
                  <span className="text-2xl font-bold">3</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">İlerleyin</h3>
                <p className="text-muted-foreground">
                  İstatistiklerinizi takip edin, başarılarınızı görün ve motivasyonunuzu koruyun.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>
      
        {/* CTA Section */}
        <section className="bg-gradient-to-r from-primary/10 to-purple-600/10 py-20">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeIn}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Ücretsiz Başlayın ve Öğrenmeyi Dönüştürün
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                Daha etkili öğrenme için hemen bugün kaydolun ve akıllı öğrenme teknolojisinin avantajlarını keşfedin.
              </p>
              <Button 
                size="lg" 
                onClick={handleGetStarted}
                className="text-lg px-8 py-6 rounded-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 shadow-md transition-all hover:shadow-lg"
              >
                Ücretsiz Hesap Oluşturun <Zap className="ml-2" />
              </Button>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="bg-background border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">exaimen</h3>
              <p className="text-muted-foreground">
                Akıllı tekrarlama algoritması ile öğrenmeyi daha verimli hale getiren sosyal öğrenme platformu.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Özellikler</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>Akıllı Tekrarlama</li>
                <li>Sınırsız Organizasyon</li>
                <li>Sosyal Öğrenme</li>
                <li>Odak Modu</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">İletişim</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>Destek</li>
                <li>Geri Bildirim</li>
                <li>İş Birliği</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Yasal</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>Gizlilik Politikası</li>
                <li>Kullanım Koşulları</li>
                <li>KVKK</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border/50 mt-8 pt-8 text-center">
            <p className="text-muted-foreground">
              &copy; 2025 exaimen. Tüm hakları saklıdır.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}