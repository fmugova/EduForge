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
    
    setShowGenerationModal(true);
    
    const formData = {
      ...generationForm,
      learningObjectives: generationForm.learningObjectives.filter(obj => obj.trim() !== "")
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
                    <div className="space-y-3">
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                            🧪
                          </div>
                          <div>
                            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                              Evidence-Based Science Teaching
                            </h4>
                            <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                              This resource will automatically incorporate <strong>Best Evidence Science Teaching (BEST)</strong> principles:
                            </p>
                            <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                              <li>• Diagnostic questions to reveal common misconceptions</li>
                              <li>• Appropriately sequenced learning progression</li>
                              <li>• Response activities to challenge misunderstandings</li>
                              <li>• Constructivist teaching approaches</li>
                              <li>• Research-based practical investigations</li>
                            </ul>
                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 italic">
                              Based on University of York Science Education Group research
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 bg-emerald-100 dark:bg-emerald-800 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                            🎯
                          </div>
                          <div>
                            <h4 className="font-medium text-emerald-900 dark:text-emerald-100 mb-1">
                              Ark Science Mastery Framework
                            </h4>
                            <p className="text-sm text-emerald-800 dark:text-emerald-200 mb-2">
                              Resources follow the <strong>four elements of excellent science education</strong>:
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                              <div>• Factual & conceptual understanding</div>
                              <div>• Language & communication</div>
                              <div>• Maths, practical & enquiry skills</div>
                              <div>• Application of knowledge & skills</div>
                            </div>
                            {(generationForm.resourceType === "lesson_plan" || generationForm.resourceType === "basic_presentation" || generationForm.resourceType === "presentation") && (
                              <>
                                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-2 mb-1">
                                  <strong>7-Part Lesson Structure:</strong>
                                </p>
                                <div className="text-xs text-emerald-600 dark:text-emerald-400 space-y-0.5">
                                  <div>Do Now → Fix It → Introduction → Check → Talk Task → Activity → Exit Ticket</div>
                                </div>
                              </>
                            )}
                            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 italic">
                              Based on Ark Curriculum Plus Science Mastery proven framework
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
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
