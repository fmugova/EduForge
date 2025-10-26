import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, MessageCircle, X, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { sanitizeChatMessage } from "@/lib/sanitization";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

type ChatMode = 'standard' | 'socratic' | 'parent_communication';
type SubjectPersonality = 'Mathematics' | 'Science' | 'English' | 'History' | 'General';

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const getContextualSuggestions = () => {
    const currentPath = window.location.pathname;
    const suggestionMap: Record<string, string[]> = {
      '/dashboard': [
        'How can I quickly generate a lesson plan?',
        'What are the best practices for differentiation?',
        'Show me how to use Bloom\'s Taxonomy questions'
      ],
      '/generator': [
        'How do I create GCSE practice papers?',
        'What exam board specifications are supported?',
        'Can you help me with prior knowledge content?'
      ],
      '/library': [
        'How can I organize my resources better?',
        'Show me how to export presentations',
        'How do I share resources with colleagues?'
      ]
    };
    return suggestionMap[currentPath] || [
      'How can I use EduGen AI effectively?',
      'What features are available?',
      'Can you help me get started?'
    ];
  };

  useEffect(() => {
    setSuggestions(getContextualSuggestions());
  }, []);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: "Hi! I'm your AI teaching assistant. I can help you with using EduGen AI, curriculum planning, resource creation, and educational best practices. What would you like to know?",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [chatMode, setChatMode] = useState<ChatMode>('standard');
  const [subjectPersonality, setSubjectPersonality] = useState<SubjectPersonality>('General');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const chatMutation = useMutation({
    mutationFn: async (question: string) => {
      // Get current page context
      const currentPage = window.location.pathname;
      const recentActivity = localStorage.getItem('recentActivity') || '';
      
      const response = await apiRequest("POST", "/api/chat", { 
        question, 
        mode: chatMode,
        subject: subjectPersonality !== 'General' ? subjectPersonality : undefined,
        currentPage,
        recentActivity
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'assistant',
        content: data.response,
        timestamp: new Date()
      }]);
    },
    onError: (error) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'assistant',
        content: "I apologize, but I'm having trouble responding right now. Please try again in a moment.",
        timestamp: new Date()
      }]);
    }
  });

  const handleSendMessage = () => {
    if (!inputMessage.trim() || chatMutation.isPending) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    chatMutation.mutate(inputMessage);
    setInputMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Chat Widget */}
      {isOpen && (
        <Card className="w-96 h-96 mb-4 shadow-xl border-2">
          <CardHeader className="pb-3 border-b bg-primary text-primary-foreground">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-foreground rounded-full flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-primary" />
                </div>
                <CardTitle className="text-lg">AI Teaching Assistant</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-primary-foreground hover:bg-primary-foreground/20"
                data-testid="button-close-chat"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-0 flex flex-col h-full">
            {/* Messages */}
            <ScrollArea 
              className="flex-1 p-4" 
              ref={scrollAreaRef}
              data-testid="chat-messages"
            >
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex",
                      message.type === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                        message.type === 'user'
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground border"
                      )}
                      data-testid={`message-${message.type}-${message.id}`}
                    >
                      <p className="whitespace-pre-wrap">{sanitizeChatMessage(message.content)}</p>
                      {message.type === 'assistant' && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {message.content.toLowerCase().includes('generate') && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-6 text-xs"
                              onClick={() => window.location.href = '/generator'}
                            >
                              Go to Generator
                            </Button>
                          )}
                          {message.content.toLowerCase().includes('bloom') && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-6 text-xs"
                              onClick={() => window.location.href = '/generator'}
                            >
                              Create Bloom's Questions
                            </Button>
                          )}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-1">
                        <p className={cn(
                          "text-xs opacity-70",
                          message.type === 'user' 
                            ? "text-primary-foreground/70" 
                            : "text-muted-foreground/70"
                        )}>
                          {message.timestamp.toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                        {message.type === 'assistant' && (
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0 opacity-50 hover:opacity-100"
                              onClick={() => {
                                // Track positive feedback
                                console.log('Positive feedback for message:', message.id);
                              }}
                            >
                              👍
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0 opacity-50 hover:opacity-100"
                              onClick={() => {
                                // Track negative feedback
                                console.log('Negative feedback for message:', message.id);
                              }}
                            >
                              👎
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {chatMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-muted border rounded-lg px-3 py-2 text-sm flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="border-t p-3">
              {messages.length === 1 && suggestions.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {suggestions.map((suggestion, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setInputMessage(suggestion);
                        inputRef.current?.focus();
                      }}
                      className="text-xs"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              )}
              <div className="flex space-x-2">
                <Input
                  ref={inputRef}
                  placeholder="Ask me anything about teaching or using EduGen AI..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={chatMutation.isPending}
                  data-testid="input-chat-message"
                  className="flex-1"
                />
                <Button
                  size="sm"
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || chatMutation.isPending}
                  data-testid="button-send-message"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-shadow"
        data-testid="button-toggle-chat"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </Button>
    </div>
  );
}