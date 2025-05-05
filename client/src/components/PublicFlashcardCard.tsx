import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { type Flashcard } from "@shared/schema";
import ReactMarkdown from 'react-markdown';

interface PublicFlashcardCardProps {
  flashcard: Flashcard;
  username: string;
  topic: { name: string; color: string };
  tags?: string[];
}

export default function PublicFlashcardCard({ 
  flashcard, 
  username, 
  topic, 
  tags = [] 
}: PublicFlashcardCardProps) {
  const { currentUser } = useAppContext();
  const { toast } = useToast();
  
  const addToMyNotesMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("You must be logged in");
      
      // Create a copy of the flashcard for the current user
      const data = {
        question: flashcard.question,
        answer: flashcard.answer,
        topicId: flashcard.topicId,
        userId: currentUser.id,
        isPublic: false
      };
      
      return apiRequest("POST", "/api/flashcards", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Flashcard added to your notes!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to add flashcard to your notes: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
      <div className="p-5">
        <div className="flex justify-between">
          <div>
            <h3 className="text-xl font-medium text-gray-900">
              <div className="prose prose-sm">
                <ReactMarkdown>
                  {flashcard.question.length > 40 ? flashcard.question.substring(0, 40) + '...' : flashcard.question}
                </ReactMarkdown>
              </div>
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Created by <span className="text-primary-600 font-medium">{username}</span>
            </p>
          </div>
          <div className="flex items-start space-x-2">
            <div className="flex items-center text-sm text-gray-500">
              <i className="ri-heart-line mr-1"></i>
              <span>{flashcard.likes}</span>
            </div>
            <div className="flex items-center text-sm text-gray-500">
              <i className="ri-bookmark-line mr-1"></i>
              <span>{flashcard.saves}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center space-x-1">
          <span 
            className="px-2 py-1 rounded-md text-xs font-medium"
            style={{
              backgroundColor: `${topic.color}20`,
              color: topic.color
            }}
          >
            {topic.name}
          </span>
          {tags.map((tag, index) => (
            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-medium">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-3 text-gray-700 prose prose-sm max-w-none">
          <ReactMarkdown>
            {flashcard.answer.length > 100 ? flashcard.answer.substring(0, 100) + '...' : flashcard.answer}
          </ReactMarkdown>
        </div>
        <div className="mt-4 flex justify-between items-center">
          <Button variant="link" className="text-sm text-primary-600 hover:text-primary-800 font-medium p-0">
            <i className="ri-eye-line mr-1"></i> Preview
          </Button>
          <Button 
            className="inline-flex items-center justify-center"
            onClick={() => addToMyNotesMutation.mutate()}
            disabled={addToMyNotesMutation.isPending}
          >
            <i className="ri-add-line mr-1"></i> 
            {addToMyNotesMutation.isPending ? "Adding..." : "Add to My Notes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
