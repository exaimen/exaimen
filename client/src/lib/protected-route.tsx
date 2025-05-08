import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import MainLayout from "../layouts/MainLayout";

interface ProtectedRouteProps {
  path: string;
  component: React.ComponentType;
}

export function ProtectedRoute({
  path,
  component: Component,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  if (!isAuthenticated) {
    // ACİL YÖNLENDİRME KULLAN - window.location.replace
    console.log("Protected Route: Kullanıcı giriş yapmamış, ACİL YÖNLENDİRME: /auth");
    window.location.replace("/auth");
    return null;
  }

  // Wrap protected routes with MainLayout
  return (
    <Route path={path}>
      <MainLayout>
        <Component />
      </MainLayout>
    </Route>
  );
}

export function PublicOnlyRoute({
  path,
  component: Component,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  if (isAuthenticated) {
    // ACİL YÖNLENDİRME KULLAN - window.location.replace
    console.log("PublicOnlyRoute: Kullanıcı zaten giriş yapmış, ACİL YÖNLENDİRME: /dashboard");
    window.location.replace("/dashboard");
    return null;
  }

  return (
    <Route path={path}>
      <Component />
    </Route>
  );
}