import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

/**
 * Test page to debug authentication and redirection issues
 */
export default function AuthTest() {
  const { user, isAuthenticated, isLoading, loginMutation, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [redirectionResult, setRedirectionResult] = useState<string>("");
  
  // Test direct navigation to dashboard
  const testDirectDashboardNavigation = () => {
    try {
      window.location.href = "/dashboard";
      setRedirectionResult("Redirecting to dashboard...");
    } catch (error) {
      setRedirectionResult(`Error: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  
  // Test wouter navigation to dashboard  
  const testWouterNavigation = () => {
    try {
      // This will be caught if we have an issue with wouter
      setRedirectionResult("Attempting wouter navigation (check console for errors)");
      // Don't actually perform this since we're trying to debug
    } catch (error) {
      setRedirectionResult(`Error: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  
  // Test login with valid credentials
  const testLogin = () => {
    loginMutation.mutate({ 
      username: "AliKhulam0FF", 
      password: "Ali54321"
    });
  };
  
  // Log auth state changes
  useEffect(() => {
    console.log("AuthTest component auth state:", { 
      isAuthenticated, 
      isLoading, 
      user,
      loginPending: loginMutation.isPending,
      logoutPending: logoutMutation.isPending
    });
  }, [isAuthenticated, isLoading, user, loginMutation.isPending, logoutMutation.isPending]);

  return (
    <div className="container mx-auto p-6">
      <Card className="w-full mb-6">
        <CardHeader>
          <CardTitle>Authentication Test Page</CardTitle>
          <CardDescription>
            Use this page to debug authentication and redirection issues
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-md">
            <h3 className="font-semibold mb-2">Current Authentication State:</h3>
            <pre className="text-sm overflow-auto p-2 bg-card rounded border">
              {JSON.stringify({
                isAuthenticated,
                isLoading,
                user: user || null,
                loginPending: loginMutation.isPending,
                logoutPending: logoutMutation.isPending
              }, null, 2)}
            </pre>
          </div>
          
          <div className="p-4 bg-muted rounded-md">
            <h3 className="font-semibold mb-2">Redirection Test Result:</h3>
            <pre className="text-sm overflow-auto p-2 bg-card rounded border">
              {redirectionResult || "No test run yet"}
            </pre>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4 p-4 border rounded-md">
              <h3 className="font-semibold">Authentication Tests</h3>
              <div className="flex gap-2">
                <Button 
                  onClick={testLogin}
                  disabled={loginMutation.isPending || isAuthenticated}
                >
                  Test Login
                </Button>
                <Button 
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending || !isAuthenticated}
                  variant="destructive"
                >
                  Test Logout
                </Button>
              </div>
            </div>
            
            <div className="space-y-4 p-4 border rounded-md">
              <h3 className="font-semibold">Navigation Tests</h3>
              <div className="flex gap-2">
                <Button 
                  onClick={testDirectDashboardNavigation}
                  variant="outline"
                >
                  Test Direct Navigation
                </Button>
                <Button 
                  onClick={testWouterNavigation}
                  variant="outline"
                >
                  Test Wouter Navigation
                </Button>
              </div>
            </div>
          </div>
          
          <Button
            onClick={() => {
              toast({
                title: "Test toast",
                description: "This is a test notification",
              });
            }}
            variant="secondary"
          >
            Test Toast Notification
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}