import React from "react";
import MainLayout from "@/layouts/MainLayout";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/context/LanguageContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { languages } from "@/context/LanguageContext";

export default function LanguageSettings() {
  const { t, currentLanguage, setLanguage } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleLanguageChange = (code: string) => {
    setLanguage(code);
    toast({
      title: t("common.success"),
      description: "Dil değiştirildi / Language changed",
    });
    
    // Force a page reload to ensure all components update after a short delay
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{t("profile.language")}</CardTitle>
            <CardDescription>
              {t("common.select.language")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {languages.map((language) => (
                <Button
                  key={language.code}
                  variant={currentLanguage.code === language.code ? "default" : "outline"}
                  className="justify-start h-16"
                  onClick={() => handleLanguageChange(language.code)}
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{language.flag}</span>
                    <div>
                      <div className="font-medium">{language.name}</div>
                      <div className="text-xs text-muted-foreground">{language.nativeName}</div>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}