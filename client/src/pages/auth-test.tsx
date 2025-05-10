import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export default function AuthTest() {
  const [domain, setDomain] = useState<string>('');
  
  useEffect(() => {
    // Mevcut domain'i al
    const currentDomain = window.location.origin;
    setDomain(currentDomain);
    
    // Konsola domain bilgisini yaz
    console.log("Uygulama domain bilgisi:", {
      origin: window.location.origin,
      host: window.location.host,
      hostname: window.location.hostname,
      fullUrl: window.location.href
    });
  }, []);
  
  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Domain Bilgisi</CardTitle>
          <CardDescription>Firebase yetkili domainler listesine eklemek için</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Domain (origin):</h3>
              <div className="p-3 bg-gray-100 rounded-md break-all font-mono text-sm">
                {domain}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Hostname:</h3>
              <div className="p-3 bg-gray-100 rounded-md break-all font-mono text-sm">
                {window.location.hostname}
              </div>
            </div>
            
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <h3 className="text-sm font-medium text-yellow-800 mb-1">Firebase Yapılandırma İçin:</h3>
              <p className="text-sm text-yellow-700">
                Bu domain'i Firebase konsolunda Authentication &gt; Settings &gt; Authorized domains alanına ekleyin.
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="outline" onClick={() => {
            navigator.clipboard.writeText(domain);
            alert("Domain kopyalandı!");
          }} className="w-full">
            Domaini Kopyala
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}