import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import PublicFlashcardCard from "@/components/PublicFlashcardCard";
import { useAppContext } from "@/context/AppContext";
import { type Flashcard, type User } from "@shared/schema";

export default function Explore() {
  const { topics } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopicIds, setSelectedTopicIds] = useState<number[]>([]);
  
  // Fetch public flashcards
  const { data: publicFlashcards = [], isLoading } = useQuery({
    queryKey: ["/api/flashcards", { public: true }],
  });
  
  // Mock usernames for demo
  const usernames = useMemo(() => {
    const names = ["Alex Johnson", "Sarah Liu", "Michael Chen", "Priya Patel", "Emma Rodriguez"];
    return (publicFlashcards as Flashcard[]).reduce((acc, flashcard) => {
      if (!acc[flashcard.userId]) {
        const randomIndex = Math.floor(Math.random() * names.length);
        acc[flashcard.userId] = names[randomIndex];
      }
      return acc;
    }, {} as Record<number, string>);
  }, [publicFlashcards]);
  
  // Filter flashcards by search query and selected topics
  const filteredFlashcards = useMemo(() => {
    return (publicFlashcards as Flashcard[]).filter(flashcard => {
      const matchesSearch = searchQuery === "" || 
        flashcard.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        flashcard.answer.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTopic = selectedTopicIds.length === 0 || 
        selectedTopicIds.includes(flashcard.topicId);
      
      return matchesSearch && matchesTopic;
    });
  }, [publicFlashcards, searchQuery, selectedTopicIds]);
  
  const toggleTopicSelection = (topicId: number) => {
    setSelectedTopicIds(prev => 
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };
  
  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-heading font-bold text-gray-900">Explore Public Notes</h1>
        <div className="relative">
          <Input
            type="text"
            placeholder="Search by topic or keyword"
            className="w-64 pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <i className="ri-search-line text-gray-400"></i>
          </div>
        </div>
      </div>

      {/* Popular Topics */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Popular Topics</h2>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button
              key={topic.id}
              className={`px-4 py-2 rounded-full border text-sm font-medium ${
                selectedTopicIds.includes(topic.id)
                  ? `bg-${topic.color.substr(1)}-500 text-white border-${topic.color.substr(1)}-600`
                  : `bg-${topic.color.substr(1)}-50 text-${topic.color.substr(1)}-700 border-${topic.color.substr(1)}-200 hover:bg-${topic.color.substr(1)}-100`
              }`}
              style={{
                backgroundColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}10`,
                color: selectedTopicIds.includes(topic.id) ? 'white' : topic.color,
                borderColor: selectedTopicIds.includes(topic.id) ? topic.color : `${topic.color}30`,
              }}
              onClick={() => toggleTopicSelection(topic.id)}
            >
              {topic.name}
            </button>
          ))}
        </div>
      </div>

      {/* Public Flashcard Sets */}
      <div className="space-y-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          {isLoading ? "Loading Flashcards..." : "Featured Flashcard Sets"}
        </h2>
        
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="h-48 rounded-lg bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : filteredFlashcards.length > 0 ? (
          <div className="space-y-6">
            {filteredFlashcards.map((flashcard: Flashcard) => {
              const topic = topics.find(t => t.id === flashcard.topicId) || { name: "Unknown", color: "#888888" };
              return (
                <PublicFlashcardCard 
                  key={flashcard.id}
                  flashcard={flashcard}
                  username={usernames[flashcard.userId] || "Anonymous"}
                  topic={topic}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No public flashcards found</h3>
            <p className="text-gray-500">
              Try changing your search query or topic filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
