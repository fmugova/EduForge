import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import AIGenerationModal from "@/components/AIGenerationModal";
import BloomsQuestionsModal from "@/components/BloomsQuestionsModal";

export default function Generator() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showGenerationModal, setShowGenerationModal] = useState(false);
  const [showBloomsModal, setShowBloomsModal] = useState(false);
  const [generationForm, setGenerationForm] = useState({
    subject: "",
    examBoard: "",
    yearGroup: "",
    resourceType: "",
    topic: "",
    learningObjectives: [""],
    includePriorKnowledge: true,
    includeDifferentiation: false,
    additionalRequirements: ""
  });

  const generateResourceMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Resource Generated",
        description: "Your educational resource has been created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      setShowGenerationModal(false);
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate resource",
        variant: "destructive",
      });
      setShowGenerationModal(false);
    },
  });

  const handleGenerate = () => {
    if (!generationForm.subject || !generationForm.examBoard || !generationForm.yearGroup || 
        !generationForm.resourceType || !generationForm.topic.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    
    const filteredObjectives = generationForm.learningObjectives.filter(obj => obj.trim() !== "");
    
    if (filteredObjectives.length === 0) {
      toast({
        title: "Learning Objectives Needed",
        description: "Please add at least one learning objective for better resource quality",
        variant: "destructive",
      });
      return;
    }
    
    // Show preview of what will be generated
    toast({
      title: "Generating Your Resource",
      description: `Creating ${generationForm.resourceType} for ${generationForm.yearGroup} ${generationForm.subject} (${generationForm.examBoard})...`,
    });
    
    setShowGenerationModal(true);
    
    const formData = {
      ...generationForm,
      learningObjectives: filteredObjectives
    };
    
    generateResourceMutation.mutate(formData);
  };

  const addLearningObjective = () => {
    setGenerationForm(prev => ({
      ...prev,
      learningObjectives: [...prev.learningObjectives, ""]
    }));
  };

  const updateLearningObjective = (index: number, value: string) => {
    setGenerationForm(prev => ({
      ...prev,
      learningObjectives: prev.learningObjectives.map((obj, i) => i === index ? value : obj)
    }));
  };

  const removeLearningObjective = (index: number) => {
    setGenerationForm(prev => ({
      ...prev,
      learningObjectives: prev.learningObjectives.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background" data-testid="generator-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="UK Curriculum AI Generator" description="Create GCSE & A-Level aligned resources with advanced pedagogical AI" />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                    <i className="fas fa-magic text-primary-foreground text-lg"></i>
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Advanced Resource Generator</CardTitle>
                    <p className="text-muted-foreground">Create detailed, curriculum-aligned educational resources</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="subject">Subject *</Label>
                    <Select value={generationForm.subject} onValueChange={(value) => 
                      setGenerationForm(prev => ({ ...prev, subject: value }))
                    }>
                      <SelectTrigger data-testid="select-subject">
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
                  
                  <div>
                    <Label htmlFor="examBoard">Exam Board *</Label>
                    <Select value={generationForm.examBoard} onValueChange={(value) => 
                      setGenerationForm(prev => ({ ...prev, examBoard: value }))
                    }>
                      <SelectTrigger data-testid="select-exam-board">
                        <SelectValue placeholder="Select exam board" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AQA">AQA (Assessment and Qualifications Alliance)</SelectItem>
                        <SelectItem value="Edexcel">Edexcel (Pearson)</SelectItem>
                        <SelectItem value="OCR">OCR (Oxford, Cambridge and RSA)</SelectItem>
                        <SelectItem value="WJEC">WJEC/Eduqas</SelectItem>
                        <SelectItem value="CCEA">CCEA (Northern Ireland)</SelectItem>
                        <SelectItem value="CIE">Cambridge International</SelectItem>
                        <SelectItem value="IB">International Baccalaureate</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="yearGroup">Year Group *</Label>
                    <Select value={generationForm.yearGroup} onValueChange={(value) => 
                      setGenerationForm(prev => ({ ...prev, yearGroup: value }))
                    }>
                      <SelectTrigger data-testid="select-year-group">
                        <SelectValue placeholder="Select year group" />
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
                </div>

                <div>
                  <Label htmlFor="resourceType">Resource Type *</Label>
                  <Select value={generationForm.resourceType} onValueChange={(value) => 
                    setGenerationForm(prev => ({ ...prev, resourceType: value }))
                  }>
                    <SelectTrigger data-testid="select-resource-type">
                      <SelectValue placeholder="Select resource type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic_presentation">🎞️ Presentation</SelectItem>
                      <SelectItem value="presentation">📊 Interactive Presentation</SelectItem>
                      <SelectItem value="worksheet">📝 Worksheet</SelectItem>
                      <SelectItem value="quiz">❓ Quiz/Assessment</SelectItem>
                      <SelectItem value="exam_paper">📋 Exam Paper</SelectItem>
                      <SelectItem value="lesson_plan">📖 Lesson Plan</SelectItem>
                      <SelectItem value="gcse_practice">🎯 GCSE Practice Paper</SelectItem>
                      <SelectItem value="a_level_practice">🎓 A-Level Practice</SelectItem>
                      <SelectItem value="revision_guide">📚 Revision Guide</SelectItem>
                      <SelectItem value="interactive_lesson">🚀 Interactive Lesson</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Topic and Objectives */}
                <div>
                  <Label htmlFor="topic">Topic / Main Learning Focus *</Label>
                  <Textarea 
                    id="topic"
                    data-testid="textarea-topic"
                    rows={3} 
                    placeholder="e.g., Quadratic equations - solving by factorisation method with real-world applications"
                    value={generationForm.topic}
                    onChange={(e) => setGenerationForm(prev => ({ ...prev, topic: e.target.value }))}
                  />
                </div>

                {/* Learning Objectives */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Specific Learning Objectives</Label>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={addLearningObjective}
                      data-testid="button-add-objective"
                    >
                      <i className="fas fa-plus mr-2"></i>
                      Add Objective
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {generationForm.learningObjectives.map((objective, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          placeholder={`Learning objective ${index + 1}`}
                          value={objective}
                          onChange={(e) => updateLearningObjective(index, e.target.value)}
                          data-testid={`input-objective-${index}`}
                        />
                        {generationForm.learningObjectives.length > 1 && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => removeLearningObjective(index)}
                            data-testid={`button-remove-objective-${index}`}
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Additional Options */}
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="prior-knowledge" 
                        checked={generationForm.includePriorKnowledge}
                        onCheckedChange={(checked) => 
                          setGenerationForm(prev => ({ ...prev, includePriorKnowledge: !!checked }))
                        }
                        data-testid="checkbox-prior-knowledge"
                      />
                      <Label htmlFor="prior-knowledge" className="text-sm">Include prior knowledge review</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="differentiation"
                        checked={generationForm.includeDifferentiation}
                        onCheckedChange={(checked) => 
                          setGenerationForm(prev => ({ ...prev, includeDifferentiation: !!checked }))
                        }
                        data-testid="checkbox-differentiation"
                      />
                      <Label htmlFor="differentiation" className="text-sm">Add differentiation strategies</Label>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="additionalRequirements">Additional Requirements</Label>
                    <Textarea 
                      id="additionalRequirements"
                      data-testid="textarea-additional"
                      rows={3} 
                      placeholder="Any specific requirements, teaching strategies, or focus areas..."
                      value={generationForm.additionalRequirements}
                      onChange={(e) => setGenerationForm(prev => ({ ...prev, additionalRequirements: e.target.value }))}
                    />
                  </div>
                  
                  {(generationForm.subject === "Science" || generationForm.subject === "Physics" || 
                    generationForm.subject === "Chemistry" || generationForm.subject === "Biology") && (
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-emerald-50 dark:from-blue-900/20 dark:to-emerald-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          🧪
                        </div>
                        <div>
                          <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                            Advanced Science Teaching
                          </h4>
                          <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                            Science resources automatically include <strong>advanced pedagogical approaches</strong>:
                          </p>
                          <div className="grid grid-cols-2 gap-2 text-xs text-blue-700 dark:text-blue-300">
                            <div>• Misconception-based questioning</div>
                            <div>• Structured lesson progression</div>
                            <div>• Practical investigation focus</div>
                            <div>• Scientific language development</div>
                            <div>• Mathematical skills integration</div>
                            <div>• Real-world applications</div>
                          </div>
                          {(generationForm.resourceType === "lesson_plan" || generationForm.resourceType === "basic_presentation" || generationForm.resourceType === "presentation") && (
                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                              Includes comprehensive lesson structure with retrieval practice, formative assessment, and reflection activities
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Framework Quality Notice */}
                <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div>
                      <h4 className="font-medium text-green-900 dark:text-green-100 mb-1">
                        AI Prompt Training Framework Active
                      </h4>
                      <p className="text-sm text-green-800 dark:text-green-200 mb-2">
                        All resources meet quality standards (≥4.0/5.0):
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-xs text-green-700 dark:text-green-300">
                        <div>✅ Curriculum aligned</div>
                        <div>✅ Print-ready format</div>
                        <div>✅ No placeholders</div>
                        <div>✅ Age-appropriate</div>
                        <div>✅ Differentiated</div>
                        <div>✅ Assessment built-in</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Generate Buttons */}
                <div className="pt-4 border-t border-border space-y-3">
                  <Button 
                    className="w-full py-6 text-lg" 
                    onClick={handleGenerate}
                    disabled={generateResourceMutation.isPending}
                    data-testid="button-generate"
                  >
                    <i className="fas fa-magic mr-2"></i>
                    {generateResourceMutation.isPending ? "Generating Resource..." : "Generate Resource with AI"}
                  </Button>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        Or use specialized generators
                      </span>
                    </div>
                  </div>
                  
                  <Button 
                    variant="outline"
                    className="w-full py-4" 
                    onClick={() => setShowBloomsModal(true)}
                    data-testid="button-blooms-questions"
                  >
                    🎯 <span className="ml-2">Generate Bloom's Taxonomy Questions</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <AIGenerationModal 
        open={showGenerationModal} 
        onClose={() => setShowGenerationModal(false)}
        isGenerating={generateResourceMutation.isPending}
      />
      
      <BloomsQuestionsModal 
        open={showBloomsModal}
        onOpenChange={setShowBloomsModal}
      />
    </div>
  );
}
