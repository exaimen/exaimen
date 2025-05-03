import { useAppContext } from "@/context/AppContext";
import MainLayout from "@/layouts/MainLayout";
import MoodTrackerComponent from "@/components/MoodTracker";

export default function MoodTrackerPage() {
  const { currentUser } = useAppContext();
  
  if (!currentUser) {
    return (
      <MainLayout>
        <div className="container py-8">
          <h1 className="text-2xl font-bold mb-4">Motivasyon Takibi</h1>
          <p>Lütfen bu özelliği kullanmak için giriş yapın.</p>
        </div>
      </MainLayout>
    );
  }
  
  return (
    <MainLayout>
      <div className="container py-8">
        <MoodTrackerComponent />
      </div>
    </MainLayout>
  );
}