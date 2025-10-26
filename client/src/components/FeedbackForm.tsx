
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Bug, Lightbulb, AlertTriangle } from "lucide-react";

type FeedbackType = "bug" | "crash" | "improvement" | "general";

interface FeedbackFormProps {
  variant?: "button" | "icon";
}

export default function FeedbackForm({ variant = "button" }: FeedbackFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<FeedbackType>("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const feedbackMutation = useMutation({
    mutationFn: async (data: { type: FeedbackType; message: string; email?: string }) => {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to submit feedback");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Feedback submitted",
        description: "Thank you for your feedback! We'll review it shortly.",
      });
      setIsOpen(false);
      setMessage("");
      setEmail("");
      setFeedbackType("general");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) {
      toast({
        title: "Message required",
        description: "Please provide some feedback details.",
        variant: "destructive",
      });
      return;
    }

    feedbackMutation.mutate({
      type: feedbackType,
      message: message.trim(),
      email: email.trim() || undefined,
    });
  };

  const getFeedbackIcon = () => {
    switch (feedbackType) {
      case "bug":
        return <Bug className="w-5 h-5 text-red-500" />;
      case "crash":
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case "improvement":
        return <Lightbulb className="w-5 h-5 text-yellow-500" />;
      default:
        return <MessageSquare className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {variant === "icon" ? (
          <Button variant="ghost" size="icon" title="Send Feedback">
            <MessageSquare className="w-5 h-5" />
          </Button>
        ) : (
          <Button variant="outline" size="sm">
            <MessageSquare className="w-4 h-4 mr-2" />
            Send Feedback
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getFeedbackIcon()}
            Send Feedback
          </DialogTitle>
          <DialogDescription>
            Help us improve EduGen AI by reporting bugs, crashes, or suggesting improvements.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="feedback-type">Feedback Type *</Label>
            <Select
              value={feedbackType}
              onValueChange={(value) => setFeedbackType(value as FeedbackType)}
            >
              <SelectTrigger id="feedback-type">
                <SelectValue placeholder="Select feedback type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    General Feedback
                  </div>
                </SelectItem>
                <SelectItem value="bug">
                  <div className="flex items-center gap-2">
                    <Bug className="w-4 h-4" />
                    Bug Report
                  </div>
                </SelectItem>
                <SelectItem value="crash">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Crash Report
                  </div>
                </SelectItem>
                <SelectItem value="improvement">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" />
                    Feature Request
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="feedback-message">Message *</Label>
            <Textarea
              id="feedback-message"
              placeholder={
                feedbackType === "crash"
                  ? "Please describe what you were doing when the crash occurred..."
                  : feedbackType === "bug"
                  ? "Please describe the bug and steps to reproduce it..."
                  : feedbackType === "improvement"
                  ? "Please describe your feature request or improvement idea..."
                  : "Share your thoughts, suggestions, or concerns..."
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              required
            />
            <p className="text-xs text-muted-foreground">
              {feedbackType === "crash" && "Include any error messages if possible."}
              {feedbackType === "bug" && "The more details you provide, the easier it is to fix."}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="feedback-email">Email (Optional)</Label>
            <Input
              id="feedback-email"
              type="email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Provide your email if you'd like us to follow up with you.
            </p>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={feedbackMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={feedbackMutation.isPending}>
              {feedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
