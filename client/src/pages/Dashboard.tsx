import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import QuickActionCard from "@/components/QuickActionCard";
import AIGenerationModal from "@/components/AIGenerationModal";
import RecentResources from "@/components/RecentResources";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@uppy/core";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [showGenerationModal, setShowGenerationModal] = useState(false);
  const [generationForm, setGenerationForm] = useState({
    subject: "Mathematics",
    examBoard: "AQA",
    yearGroup: "Year 10",
    resourceType: "presentation",
    topic: "",
    includePriorKnowledge: true,
    includeDifferentiation: false,
    additionalRequirements: ""
  });

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const generateResourceMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/generate", data);
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Resource Generated Successfully! 🎉",
        description: `${data.resource.title} is ready to use. Check your Resource Library to view it.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      setShowGenerationModal(false);
      
      // Track recent activity for AI context
      localStorage.setItem('recentActivity', `Generated ${data.resource.type} for ${data.resource.subject} - ${data.resource.topic}`);
    },
    onError: (error) => {
      console.error('Generation error details:', error);
      const errorMessage = error.message || "Failed to generate resource. Please try again.";
      const suggestions = errorMessage.includes('API') 
        ? "Check your internet connection and try again." 
        : "Try simplifying your request or contact support if the issue persists.";
      
      toast({
        title: "Generation Failed",
        description: `${errorMessage}\n\n${suggestions}`,
        variant: "destructive",
      });
      setShowGenerationModal(false);
    },
  });

  const handleGenerate = () => {
    if (!generationForm.topic.trim()) {
      toast({
        title: "Topic Required",
        description: "Please enter a topic or learning objective",
        variant: "destructive",
      });
      return;
    }
    
    setShowGenerationModal(true);
    generateResourceMutation.mutate(generationForm);
  };

  const handleQuickAction = (resourceType: string) => {
    setGenerationForm(prev => ({ ...prev, resourceType }));
    // You could open the generator directly or navigate to it
  };

  const handleFileUpload = async () => {
    return {
      method: "PUT" as const,
      url: await apiRequest("POST", "/api/objects/upload")
        .then(res => res.json())
        .then(data => data.uploadURL),
    };
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadedFile = result.successful[0];
      toast({
        title: "File Uploaded",
        description: `${uploadedFile.name} has been uploaded successfully!`,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background" data-testid="dashboard-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          {/* Quick Actions Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <QuickActionCard
              icon="fas fa-presentation"
              title="PowerPoint"
              description="Structured lessons"
              color="primary"
              onClick={() => handleQuickAction("presentation")}
              buttonText="Create Presentation"
              data-testid="card-powerpoint"
            />
            <QuickActionCard
              icon="fas fa-file-alt"
              title="Worksheet"
              description="Practice materials"
              color="secondary"
              onClick={() => handleQuickAction("worksheet")}
              buttonText="Generate Worksheet"
              data-testid="card-worksheet"
            />
            <QuickActionCard
              icon="fas fa-question-circle"
              title="Quiz"
              description="Assessment tools"
              color="accent"
              onClick={() => handleQuickAction("quiz")}
              buttonText="Build Quiz"
              data-testid="card-quiz"
            />
            <QuickActionCard
              icon="fas fa-exam"
              title="Exam Paper"
              description="Practice exams"
              color="chart-4"
              onClick={() => handleQuickAction("exam_paper")}
              buttonText="Create Exam"
              data-testid="card-exam"
            />
          </div>

          {/* AI Generator Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <Card data-testid="ai-generator-card">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                      <i className="fas fa-magic text-primary-foreground"></i>
                    </div>
                    <CardTitle className="text-xl">AI Resource Generator</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="subject">Subject</Label>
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
                            <SelectItem value="History">History</SelectItem>
                            <SelectItem value="Geography">Geography</SelectItem>
                            <SelectItem value="Physics">Physics</SelectItem>
                            <SelectItem value="Chemistry">Chemistry</SelectItem>
                            <SelectItem value="Biology">Biology</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="examBoard">Exam Board</Label>
                        <Select value={generationForm.examBoard} onValueChange={(value) => 
                          setGenerationForm(prev => ({ ...prev, examBoard: value }))
                        }>
                          <SelectTrigger data-testid="select-exam-board">
                            <SelectValue placeholder="Select exam board" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="AQA">AQA</SelectItem>
                            <SelectItem value="Edexcel">Edexcel</SelectItem>
                            <SelectItem value="OCR">OCR</SelectItem>
                            <SelectItem value="WJEC">WJEC</SelectItem>
                            <SelectItem value="CIE">CIE</SelectItem>
                            <SelectItem value="IB">IB</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="yearGroup">Year Group</Label>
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
                      <div>
                        <Label htmlFor="resourceType">Resource Type</Label>
                        <Select value={generationForm.resourceType} onValueChange={(value) => 
                          setGenerationForm(prev => ({ ...prev, resourceType: value }))
                        }>
                          <SelectTrigger data-testid="select-resource-type">
                            <SelectValue placeholder="Select resource type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="presentation">Lesson Plan</SelectItem>
                            <SelectItem value="worksheet">Worksheet</SelectItem>
                            <SelectItem value="quiz">Quiz</SelectItem>
                            <SelectItem value="exam_paper">Assessment</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="topic">Topic / Learning Objective</Label>
                      <Textarea 
                        id="topic"
                        data-testid="textarea-topic"
                        rows={3} 
                        placeholder="e.g., Quadratic equations, solving by factorisation"
                        value={generationForm.topic}
                        onChange={(e) => setGenerationForm(prev => ({ ...prev, topic: e.target.value }))}
                      />
                    </div>
                    
                    <div className="flex items-center space-x-4">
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
                        <Label htmlFor="differentiation" className="text-sm">Add differentiation</Label>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Button 
                        className="w-full" 
                        onClick={handleGenerate}
                        disabled={generateResourceMutation.isPending}
                        data-testid="button-generate"
                      >
                        <i className="fas fa-magic mr-2"></i>
                        {generateResourceMutation.isPending ? "Generating..." : "Generate Resource with AI"}
                      </Button>
                      <p className="text-xs text-muted-foreground text-center">
                        ✅ Framework Quality: Ready-to-use • No placeholders • Exam board aligned
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Upload & Modify Section */}
            <Card data-testid="upload-modify-card">
              <CardHeader>
                <CardTitle className="text-lg">Upload & Modify</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <ObjectUploader
                    maxNumberOfFiles={5}
                    maxFileSize={10485760} // 10MB
                    onGetUploadParameters={handleFileUpload}
                    onComplete={handleUploadComplete}
                    buttonClassName="w-full border-2 border-dashed border-border rounded-lg p-8 text-center hover:bg-muted transition-colors min-h-[120px] flex items-center justify-center"
                  >
                    <div className="text-center space-y-2">
                      <i className="fas fa-upload text-muted-foreground text-3xl"></i>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Drag files here or click to upload</p>
                        <span className="text-primary hover:text-primary/80 text-sm font-medium">Browse Files</span>
                      </div>
                    </div>
                  </ObjectUploader>
                  
                  <Button 
                    className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90" 
                    variant="secondary"
                    data-testid="button-enhance-ai"
                  >
                    <i className="fas fa-magic mr-2"></i>
                    Enhance with AI
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Recent Resources & Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentResources />
            <AnalyticsDashboard />
          </div>
        </main>
      </div>

      <AIGenerationModal 
        open={showGenerationModal} 
        onClose={() => setShowGenerationModal(false)}
        isGenerating={generateResourceMutation.isPending}
      />
    </div>
  );
}
