import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import Flashcard from "@/components/Flashcard";
import TopicFilter from "@/components/TopicFilter";
import FlashcardForm from "@/components/FlashcardForm";
import { useAppContext } from "@/context/AppContext";
import { type Flashcard as FlashcardType } from "@shared/schema";

export default function MyFlashcards() {
  const { currentUser, selectedTopicId, openModal } = useAppContext();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState<FlashcardType | undefined>(undefined);
  
  // Fetch user's flashcards
  const { data: flashcards = [], isLoading } = useQuery({
    queryKey: ["/api/flashcards", { userId: currentUser?.id }],
    enabled: !!currentUser,
  });
  
  // Filter flashcards by selected topic
  const filteredFlashcards = selectedTopicId
    ? flashcards.filter((flashcard: FlashcardType) => flashcard.topicId === selectedTopicId)
    : flashcards;
  
  const handleCreateNew = () => {
    setSelectedFlashcard(undefined);
    setIsFormOpen(true);
  };
  
  const handleEditCard = (flashcard: FlashcardType) => {
    setSelectedFlashcard(flashcard);
    setIsFormOpen(true);
  };
  
  return (
    <div className="animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-heading font-bold text-gray-900">My Study Notes</h1>
        <Button onClick={handleCreateNew}>
          <i className="ri-add-line mr-1"></i> Create New
        </Button>
      </div>

      <TopicFilter />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-lg bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : filteredFlashcards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFlashcards.map((flashcard: FlashcardType) => (
            <Flashcard 
              key={flashcard.id} 
              flashcard={flashcard} 
              onEdit={handleEditCard}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No flashcards found</h3>
          <p className="text-gray-500 mb-6">
            {selectedTopicId 
              ? "You don't have any flashcards for this topic yet." 
              : "You haven't created any flashcards yet."}
          </p>
          <Button onClick={handleCreateNew}>
            <i className="ri-add-line mr-1"></i> Create Your First Flashcard
          </Button>
        </div>
      )}
      
      <FlashcardForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)}
        flashcard={selectedFlashcard}
      />
    </div>
  );
}
