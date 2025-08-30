import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle, Users, MessageCircle, BarChart3 } from "lucide-react";

interface Poll {
  id: string;
  question: string;
  options: string[];
  responses: number[];
  totalResponses: number;
}

interface InteractiveElementsProps {
  resourceId?: string;
  isTeacherView?: boolean;
}

export default function InteractiveElements({ resourceId, isTeacherView = true }: InteractiveElementsProps) {
  const [activePoll, setActivePoll] = useState<Poll | null>(null);
  const [studentResponse, setStudentResponse] = useState<string>("");
  const [hasResponded, setHasResponded] = useState(false);

  // Sample polls for demonstration
  const samplePolls: Poll[] = [
    {
      id: "1",
      question: "What is the most challenging part of quadratic equations?",
      options: ["Factoring", "Graphing", "Word problems", "Finding roots"],
      responses: [12, 8, 15, 6],
      totalResponses: 41
    },
    {
      id: "2", 
      question: "How confident do you feel about today's lesson?",
      options: ["Very confident", "Somewhat confident", "Not confident", "Need more help"],
      responses: [18, 14, 7, 2],
      totalResponses: 41
    }
  ];

  const startPoll = (poll: Poll) => {
    setActivePoll(poll);
    setHasResponded(false);
    setStudentResponse("");
  };

  const submitResponse = (optionIndex: number) => {
    if (activePoll && !hasResponded) {
      // In real implementation, this would send to backend
      setHasResponded(true);
      setActivePoll({
        ...activePoll,
        responses: activePoll.responses.map((count, idx) => 
          idx === optionIndex ? count + 1 : count
        ),
        totalResponses: activePoll.totalResponses + 1
      });
    }
  };

  if (isTeacherView) {
    return (
      <div className="space-y-6" data-testid="interactive-elements-teacher">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Interactive Engagement Tools
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {samplePolls.map((poll) => (
                <Card key={poll.id} className="border-l-4 border-l-primary">
                  <CardContent className="pt-4">
                    <h4 className="font-medium mb-2">{poll.question}</h4>
                    <div className="space-y-2 mb-4">
                      {poll.options.map((option, idx) => {
                        const percentage = poll.totalResponses > 0 
                          ? Math.round((poll.responses[idx] / poll.totalResponses) * 100) 
                          : 0;
                        return (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>{option}</span>
                              <span>{poll.responses[idx]} ({percentage}%)</span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">
                        <Users className="h-3 w-3 mr-1" />
                        {poll.totalResponses} responses
                      </Badge>
                      <Button 
                        size="sm" 
                        onClick={() => startPoll(poll)}
                        data-testid={`start-poll-${poll.id}`}
                      >
                        Launch Poll
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="border rounded-lg p-4 bg-muted/50">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Quick Discussion Prompt
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                "Discuss with your partner: How might quadratic equations be used in real life? 
                Think of examples from sports, architecture, or technology."
              </p>
              <Button size="sm" variant="outline" data-testid="launch-discussion">
                Launch Discussion (2 mins)
              </Button>
            </div>
          </CardContent>
        </Card>

        {activePoll && (
          <Card className="border-primary">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>🔴 Live Poll Active</span>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setActivePoll(null)}
                  data-testid="stop-poll"
                >
                  Stop Poll
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <h3 className="text-lg mb-4">{activePoll.question}</h3>
              <div className="space-y-3">
                {activePoll.options.map((option, idx) => {
                  const percentage = activePoll.totalResponses > 0 
                    ? Math.round((activePoll.responses[idx] / activePoll.totalResponses) * 100) 
                    : 0;
                  return (
                    <div key={idx} className="flex items-center justify-between p-3 bg-muted/50 rounded">
                      <span className="font-medium">{option}</span>
                      <div className="flex items-center gap-3">
                        <Progress value={percentage} className="w-24 h-2" />
                        <span className="text-sm font-medium w-16">{activePoll.responses[idx]} ({percentage}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 text-center">
                <Badge variant="secondary" className="text-base px-4 py-2">
                  <Users className="h-4 w-4 mr-2" />
                  {activePoll.totalResponses} students responded
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Student view
  return (
    <div className="space-y-6" data-testid="interactive-elements-student">
      {activePoll && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="text-center">📊 Class Poll</CardTitle>
          </CardHeader>
          <CardContent>
            <h3 className="text-lg mb-4 text-center">{activePoll.question}</h3>
            {!hasResponded ? (
              <RadioGroup className="space-y-3">
                {activePoll.options.map((option, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <RadioGroupItem 
                      value={idx.toString()} 
                      id={`option-${idx}`}
                      onClick={() => submitResponse(idx)}
                      data-testid={`poll-option-${idx}`}
                    />
                    <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            ) : (
              <div className="text-center space-y-3">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                <p className="text-green-600 font-medium">Response submitted!</p>
                <p className="text-sm text-muted-foreground">
                  Waiting for other students to respond...
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
      
      <Card>
        <CardHeader>
          <CardTitle className="text-center">💭 Quick Reflection</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-center">Share your thoughts about today's lesson:</p>
          <Textarea 
            placeholder="What was the most interesting thing you learned? What questions do you still have?"
            value={studentResponse}
            onChange={(e) => setStudentResponse(e.target.value)}
            className="min-h-20"
            data-testid="reflection-textarea"
          />
          <Button 
            className="w-full mt-3" 
            disabled={!studentResponse.trim()}
            data-testid="submit-reflection"
          >
            Submit Reflection
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}