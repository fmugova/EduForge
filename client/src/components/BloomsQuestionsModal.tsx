import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Clock, Target, BookOpen, Lightbulb, Scale, Rocket } from "lucide-react";

interface BloomsQuestionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function BloomsQuestionsModal({ open, onOpenChange }: BloomsQuestionsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    topic: "",
    subject: "",
    yearGroup: "",
    examBoard: "AQA",
    questionsPerLevel: 3,
    includeMarkScheme: false
  });

  const generateBloomsMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate-blooms-questions", data);
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Bloom's Taxonomy Questions Generated",
        description: `Successfully created ${data.bloomsQuestions.totalQuestions || 18} questions across all cognitive levels!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      onOpenChange(false);
      setFormData({
        topic: "",
        subject: "",
        yearGroup: "",
        examBoard: "AQA",
        questionsPerLevel: 3,
        includeMarkScheme: false
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate Bloom's taxonomy questions",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!formData.topic || !formData.subject || !formData.yearGroup) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    
    generateBloomsMutation.mutate(formData);
  };

  const bloomsLevels = [
    {
      level: "Remember",
      icon: BookOpen,
      color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      description: "Recall facts, basic concepts, and answers",
      verbs: "List, Define, Identify, Recall, Name"
    },
    {
      level: "Understand", 
      icon: Lightbulb,
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      description: "Explain ideas or concepts",
      verbs: "Summarize, Explain, Classify, Compare"
    },
    {
      level: "Apply",
      icon: Target,
      color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200", 
      description: "Use information in new situations",
      verbs: "Solve, Demonstrate, Use, Execute"
    },
    {
      level: "Analyze",
      icon: Scale,
      color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      description: "Draw connections among ideas",
      verbs: "Compare, Contrast, Organize, Attribute"
    },
    {
      level: "Evaluate",
      icon: Scale,
      color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      description: "Justify a stand or decision",
      verbs: "Judge, Critique, Assess, Defend"
    },
    {
      level: "Create",
      icon: Rocket,
      color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      description: "Produce new or original work",
      verbs: "Design, Generate, Plan, Construct"
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            🎯 Bloom's Taxonomy Question Generator
          </DialogTitle>
          <DialogDescription>
            Generate comprehensive questions across all six cognitive levels of Bloom's Revised Taxonomy for enhanced critical thinking and assessment.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Configuration Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Question Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="topic">Topic *</Label>
                  <Input
                    id="topic"
                    placeholder="e.g., Quadratic Equations, Photosynthesis, World War I"
                    value={formData.topic}
                    onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                    data-testid="input-bloom-topic"
                  />
                </div>
                
                <div>
                  <Label htmlFor="subject">Subject *</Label>
                  <Select value={formData.subject} onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, subject: value }))
                  }>
                    <SelectTrigger data-testid="select-bloom-subject">
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Mathematics">Mathematics</SelectItem>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Science">Science</SelectItem>
                      <SelectItem value="Physics">Physics</SelectItem>
                      <SelectItem value="Chemistry">Chemistry</SelectItem>
                      <SelectItem value="Biology">Biology</SelectItem>
                      <SelectItem value="History">History</SelectItem>
                      <SelectItem value="Geography">Geography</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="Art">Art</SelectItem>
                      <SelectItem value="Music">Music</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="yearGroup">Year Group *</Label>
                  <Select value={formData.yearGroup} onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, yearGroup: value }))
                  }>
                    <SelectTrigger data-testid="select-bloom-year">
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Year 7">Year 7</SelectItem>
                      <SelectItem value="Year 8">Year 8</SelectItem>
                      <SelectItem value="Year 9">Year 9</SelectItem>
                      <SelectItem value="Year 10">Year 10</SelectItem>
                      <SelectItem value="Year 11">Year 11</SelectItem>
                      <SelectItem value="Year 12">Year 12</SelectItem>
                      <SelectItem value="Year 13">Year 13</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="examBoard">Exam Board</Label>
                  <Select value={formData.examBoard} onValueChange={(value) => 
                    setFormData(prev => ({ ...prev, examBoard: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AQA">AQA</SelectItem>
                      <SelectItem value="Edexcel">Edexcel</SelectItem>
                      <SelectItem value="OCR">OCR</SelectItem>
                      <SelectItem value="WJEC">WJEC</SelectItem>
                      <SelectItem value="CCEA">CCEA</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="questionsPerLevel">Questions per Level</Label>
                  <Select 
                    value={formData.questionsPerLevel.toString()} 
                    onValueChange={(value) => 
                      setFormData(prev => ({ ...prev, questionsPerLevel: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 questions</SelectItem>
                      <SelectItem value="3">3 questions</SelectItem>
                      <SelectItem value="4">4 questions</SelectItem>
                      <SelectItem value="5">5 questions</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeMarkScheme"
                  checked={formData.includeMarkScheme}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, includeMarkScheme: !!checked }))
                  }
                />
                <Label htmlFor="includeMarkScheme" className="text-sm">
                  Include marking guidance and assessment criteria
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Bloom's Taxonomy Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Bloom's Taxonomy Framework</CardTitle>
              <p className="text-sm text-muted-foreground">
                Questions will be generated across all six cognitive levels, progressing from lower-order to higher-order thinking skills.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {bloomsLevels.map((level) => {
                  const IconComponent = level.icon;
                  return (
                    <div key={level.level} className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <IconComponent className="w-4 h-4" />
                        <Badge className={level.color}>
                          {level.level}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">
                        {level.description}
                      </p>
                      <p className="text-xs font-mono text-muted-foreground">
                        {level.verbs}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Generation Summary */}
          <div className="bg-primary/5 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4" />
              <span className="font-medium">Generation Summary</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Will generate {formData.questionsPerLevel} questions × 6 levels = {formData.questionsPerLevel * 6} total questions
              {formData.includeMarkScheme && " with detailed marking schemes"}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleGenerate}
              disabled={generateBloomsMutation.isPending}
              data-testid="button-generate-blooms"
            >
              {generateBloomsMutation.isPending ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Generating Questions...
                </>
              ) : (
                <>
                  🎯 Generate Bloom's Questions
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}