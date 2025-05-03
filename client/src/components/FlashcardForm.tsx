import { useState } from "react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppContext } from "@/context/AppContext";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Flashcard } from "@shared/schema";

interface FlashcardFormProps {
  isOpen: boolean;
  onClose: () => void;
  flashcard?: Flashcard;
}

export default function FlashcardForm({ isOpen, onClose, flashcard }: FlashcardFormProps) {
  const { currentUser, topics } = useAppContext();
  const { toast } = useToast();
  
  const [topicId, setTopicId] = useState<string>(flashcard?.topicId.toString() || "");
  const [question, setQuestion] = useState<string>(flashcard?.question || "");
  const [answer, setAnswer] = useState<string>(flashcard?.answer || "");
  const [isPublic, setIsPublic] = useState<boolean>(flashcard?.isPublic || false);
  
  const createFlashcardMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("You must be logged in");
      if (!topicId) throw new Error("Please select a topic");
      if (!question.trim()) throw new Error("Question is required");
      if (!answer.trim()) throw new Error("Answer is required");
      
      const data = {
        topicId: parseInt(topicId),
        userId: currentUser.id,
        question: question.trim(),
        answer: answer.trim(),
        isPublic
      };
      
      if (flashcard) {
        // Update existing flashcard
        return apiRequest("PATCH", `/api/flashcards/${flashcard.id}`, data);
      } else {
        // Create new flashcard
        return apiRequest("POST", "/api/flashcards", data);
      }
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: flashcard 
          ? "Flashcard updated successfully!" 
          : "Flashcard created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      resetForm();
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to ${flashcard ? 'update' : 'create'} flashcard: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  const resetForm = () => {
    setTopicId("");
    setQuestion("");
    setAnswer("");
    setIsPublic(false);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createFlashcardMutation.mutate();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{flashcard ? "Edit Flashcard" : "Create New Flashcard"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="topic">Topic</Label>
              <Select 
                value={topicId} 
                onValueChange={setTopicId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a topic" />
                </SelectTrigger>
                <SelectContent>
                  {topics.map((topic) => (
                    <SelectItem key={topic.id} value={topic.id.toString()}>
                      {topic.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="question">Question</Label>
              <Textarea 
                id="question"
                placeholder="Enter your question here"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={3}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="answer">Answer</Label>
              <Textarea 
                id="answer"
                placeholder="Enter your answer here"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={4}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="share-publicly" 
                checked={isPublic}
                onCheckedChange={(checked) => setIsPublic(checked as boolean)}
              />
              <Label htmlFor="share-publicly">Share this flashcard publicly</Label>
            </div>
          </div>
          
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">Cancel</Button>
            </DialogClose>
            <Button 
              type="submit" 
              disabled={createFlashcardMutation.isPending}
            >
              {createFlashcardMutation.isPending ? "Saving..." : (flashcard ? "Update" : "Create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
