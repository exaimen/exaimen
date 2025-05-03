import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { type FocusSession } from "@shared/schema";

export default function Profile() {
  const { currentUser } = useAppContext();
  
  // Fetch user's focus sessions
  const { data: focusSessions = [] } = useQuery({
    queryKey: ["/api/focus-sessions", { userId: currentUser?.id }],
    enabled: !!currentUser,
  });
  
  // Calculate total study time in minutes
  const totalStudyTime = (focusSessions as FocusSession[]).reduce(
    (total, session) => total + session.duration,
    0
  );
  
  // Format time (convert minutes to hours and minutes)
  const formatStudyTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };
  
  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-heading font-bold text-gray-900">Your Profile</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Study Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatStudyTime(totalStudyTime)}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Focus Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{focusSessions.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Flashcards Created</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {focusSessions.length > 0 ? (
              <div className="space-y-4">
                {(focusSessions as FocusSession[]).slice(0, 5).map((session, index) => (
                  <div key={index} className="flex justify-between border-b border-gray-100 pb-2 last:border-0">
                    <div>
                      <p className="font-medium">Focus Session</p>
                      <p className="text-sm text-gray-500">
                        {new Date(session.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-secondary-600">{session.duration} min</p>
                      <p className="text-sm text-gray-500">
                        {session.flashcardIds.length} cards
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No activity recorded yet.</p>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Account Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Username</p>
                <p className="font-medium">{currentUser?.username || 'Loading...'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Display Name</p>
                <p className="font-medium">{currentUser?.displayName || 'Loading...'}</p>
              </div>
              <div className="pt-2">
                <button className="text-sm text-primary-600 hover:text-primary-800 font-medium">
                  Change Password
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
