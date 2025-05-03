import { useAppContext } from "@/context/AppContext";

export default function Header() {
  const { currentUser } = useAppContext();
  
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-2xl font-heading font-bold text-primary">StudyShare</span>
            </div>
          </div>
          <div className="flex items-center">
            <button className="p-1 rounded-full text-gray-500 hover:text-primary focus:outline-none">
              <i className="ri-notification-3-line text-xl"></i>
            </button>
            <button className="ml-4 flex items-center">
              <img 
                className="h-8 w-8 rounded-full object-cover"
                src={currentUser?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=anonymous"} 
                alt="User avatar"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
