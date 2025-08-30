import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, BookOpen, Download, Upload, Users, Clock, Target, CheckCircle } from "lucide-react";

interface CurriculumPlanForm {
  title: string;
  subject: string;
  examBoard: string;
  yearGroups: string[];
  curriculumDuration: string;
  lessonsPerWeek: number;
  startDate: string;
  endDate: string;
  bigIdeas: string[];
  termStructure: {
    autumn: { start: string; end: string; halfTerm: string };
    spring: { start: string; end: string; halfTerm: string };
    summer: { start: string; end: string; halfTerm: string };
  };
}

export default function CurriculumPlanning() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeStep, setActiveStep] = useState(1);
  
  const [planForm, setPlanForm] = useState<CurriculumPlanForm>({
    title: "",
    subject: "",
    examBoard: "",
    yearGroups: [],
    curriculumDuration: "",
    lessonsPerWeek: 3,
    startDate: "",
    endDate: "",
    bigIdeas: [""],
    termStructure: {
      autumn: { start: "2024-09-02", end: "2024-12-20", halfTerm: "2024-10-28" },
      spring: { start: "2025-01-06", end: "2025-04-04", halfTerm: "2025-02-17" },
      summer: { start: "2025-04-21", end: "2025-07-18", halfTerm: "2025-05-26" }
    }
  });

  const { data: existingPlans, isLoading } = useQuery({
    queryKey: ["/api/curriculum-plans"]
  });

  const generateCurriculumMutation = useMutation({
    mutationFn: async (data: CurriculumPlanForm) => {
      const response = await apiRequest("POST", "/api/curriculum-plans/generate", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Curriculum Plan Generated",
        description: "Your long-term curriculum plan has been created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/curriculum-plans"] });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate curriculum plan",
        variant: "destructive",
      });
    },
  });

  const updateBigIdea = (index: number, value: string) => {
    setPlanForm(prev => ({
      ...prev,
      bigIdeas: prev.bigIdeas.map((idea, i) => i === index ? value : idea)
    }));
  };

  const addBigIdea = () => {
    setPlanForm(prev => ({
      ...prev,
      bigIdeas: [...prev.bigIdeas, ""]
    }));
  };

  const removeBigIdea = (index: number) => {
    setPlanForm(prev => ({
      ...prev,
      bigIdeas: prev.bigIdeas.filter((_, i) => i !== index)
    }));
  };

  const handleYearGroupChange = (yearGroup: string, checked: boolean) => {
    setPlanForm(prev => ({
      ...prev,
      yearGroups: checked 
        ? [...prev.yearGroups, yearGroup]
        : prev.yearGroups.filter(y => y !== yearGroup)
    }));
  };

  const handleGenerate = () => {
    if (!planForm.title || !planForm.subject || !planForm.examBoard || planForm.yearGroups.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please complete all required fields",
        variant: "destructive",
      });
      return;
    }
    
    const formData = {
      ...planForm,
      bigIdeas: planForm.bigIdeas.filter(idea => idea.trim() !== "")
    };
    
    generateCurriculumMutation.mutate(formData);
  };

  const steps = [
    { title: "Basic Information", icon: BookOpen },
    { title: "Curriculum Structure", icon: Calendar },
    { title: "Learning Framework", icon: Target },
    { title: "Generate & Export", icon: Download }
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background" data-testid="curriculum-planning-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Curriculum Planning Suite" 
          description="Design comprehensive long-term and medium-term curriculum plans for department-wide implementation" 
        />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Progress Steps */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-6">
                  {steps.map((step, index) => {
                    const StepIcon = step.icon;
                    const stepNumber = index + 1;
                    const isActive = stepNumber === activeStep;
                    const isCompleted = stepNumber < activeStep;
                    
                    return (
                      <div key={stepNumber} className="flex items-center">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                          isCompleted ? 'bg-primary border-primary text-primary-foreground' :
                          isActive ? 'border-primary text-primary' : 'border-muted text-muted-foreground'
                        }`}>
                          {isCompleted ? <CheckCircle className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                        </div>
                        <div className="ml-3">
                          <p className={`text-sm font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {step.title}
                          </p>
                        </div>
                        {index < steps.length - 1 && (
                          <div className={`w-16 h-px mx-4 ${stepNumber < activeStep ? 'bg-primary' : 'bg-muted'}`} />
                        )}
                      </div>
                    );
                  })}
                </div>
                <Progress value={(activeStep / steps.length) * 100} className="h-2" />
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Configuration */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      {steps[activeStep - 1]?.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    
                    {/* Step 1: Basic Information */}
                    {activeStep === 1 && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="planTitle">Curriculum Plan Title *</Label>
                          <Input
                            id="planTitle"
                            placeholder="e.g., GCSE Mathematics 2-Year Curriculum"
                            value={planForm.title}
                            onChange={(e) => setPlanForm({...planForm, title: e.target.value})}
                            data-testid="input-plan-title"
                          />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="subject">Subject *</Label>
                            <Select value={planForm.subject} onValueChange={(value) => setPlanForm({...planForm, subject: value})}>
                              <SelectTrigger data-testid="select-subject">
                                <SelectValue placeholder="Select subject" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Mathematics">🔢 Mathematics</SelectItem>
                                <SelectItem value="Science">🔬 Science</SelectItem>
                                <SelectItem value="Physics">⚛️ Physics</SelectItem>
                                <SelectItem value="Chemistry">🧪 Chemistry</SelectItem>
                                <SelectItem value="Biology">🧬 Biology</SelectItem>
                                <SelectItem value="English">📚 English</SelectItem>
                                <SelectItem value="History">🏛️ History</SelectItem>
                                <SelectItem value="Geography">🌍 Geography</SelectItem>
                                <SelectItem value="Languages">🗣️ Languages</SelectItem>
                                <SelectItem value="Art">🎨 Art</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div>
                            <Label htmlFor="examBoard">Exam Board *</Label>
                            <Select value={planForm.examBoard} onValueChange={(value) => setPlanForm({...planForm, examBoard: value})}>
                              <SelectTrigger data-testid="select-exam-board">
                                <SelectValue placeholder="Select exam board" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="AQA">AQA (Assessment and Qualifications Alliance)</SelectItem>
                                <SelectItem value="Edexcel">Edexcel (Pearson)</SelectItem>
                                <SelectItem value="OCR">OCR (Oxford, Cambridge and RSA)</SelectItem>
                                <SelectItem value="WJEC">WJEC/Eduqas</SelectItem>
                                <SelectItem value="CCEA">CCEA (Northern Ireland)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label>Year Groups *</Label>
                          <div className="grid grid-cols-4 gap-2 mt-2">
                            {["Year 7", "Year 8", "Year 9", "Year 10", "Year 11", "Year 12", "Year 13"].map((year) => (
                              <div key={year} className="flex items-center space-x-2">
                                <Checkbox
                                  id={year}
                                  checked={planForm.yearGroups.includes(year)}
                                  onCheckedChange={(checked) => handleYearGroupChange(year, !!checked)}
                                  data-testid={`checkbox-${year.toLowerCase().replace(" ", "-")}`}
                                />
                                <Label htmlFor={year} className="text-sm">{year}</Label>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="duration">Curriculum Duration *</Label>
                          <Select value={planForm.curriculumDuration} onValueChange={(value) => setPlanForm({...planForm, curriculumDuration: value})}>
                            <SelectTrigger data-testid="select-duration">
                              <SelectValue placeholder="Select curriculum duration" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="2_year_gcse">📘 2-Year GCSE Curriculum</SelectItem>
                              <SelectItem value="3_year_gcse">📙 3-Year GCSE Curriculum</SelectItem>
                              <SelectItem value="5_year_curriculum">📚 5-Year Comprehensive Curriculum (Y7-Y11)</SelectItem>
                              <SelectItem value="a_level_2_year">🎓 2-Year A-Level Curriculum</SelectItem>
                              <SelectItem value="key_stage_3">📖 Key Stage 3 (Years 7-9)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {/* Step 2: Curriculum Structure */}
                    {activeStep === 2 && (
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="lessonsPerWeek">Lessons Per Week *</Label>
                            <Input
                              id="lessonsPerWeek"
                              type="number"
                              min="1"
                              max="10"
                              value={planForm.lessonsPerWeek}
                              onChange={(e) => setPlanForm({...planForm, lessonsPerWeek: parseInt(e.target.value)})}
                              data-testid="input-lessons-per-week"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="startDate">Academic Year Start *</Label>
                            <Input
                              id="startDate"
                              type="date"
                              value={planForm.startDate}
                              onChange={(e) => setPlanForm({...planForm, startDate: e.target.value})}
                              data-testid="input-start-date"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="endDate">Academic Year End *</Label>
                            <Input
                              id="endDate"
                              type="date"
                              value={planForm.endDate}
                              onChange={(e) => setPlanForm({...planForm, endDate: e.target.value})}
                              data-testid="input-end-date"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-base font-medium">Term Structure</Label>
                          <p className="text-sm text-muted-foreground mb-4">Configure your school's term dates for accurate curriculum sequencing</p>
                          
                          {Object.entries(planForm.termStructure).map(([term, dates]) => (
                            <div key={term} className="mb-4 p-4 border rounded-lg">
                              <h4 className="font-medium mb-2 capitalize">{term} Term</h4>
                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <Label className="text-xs">Start Date</Label>
                                  <Input
                                    type="date"
                                    value={dates.start}
                                    onChange={(e) => setPlanForm(prev => ({
                                      ...prev,
                                      termStructure: {
                                        ...prev.termStructure,
                                        [term]: { ...dates, start: e.target.value }
                                      }
                                    }))}
                                    className="text-xs"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">Half Term</Label>
                                  <Input
                                    type="date"
                                    value={dates.halfTerm}
                                    onChange={(e) => setPlanForm(prev => ({
                                      ...prev,
                                      termStructure: {
                                        ...prev.termStructure,
                                        [term]: { ...dates, halfTerm: e.target.value }
                                      }
                                    }))}
                                    className="text-xs"
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs">End Date</Label>
                                  <Input
                                    type="date"
                                    value={dates.end}
                                    onChange={(e) => setPlanForm(prev => ({
                                      ...prev,
                                      termStructure: {
                                        ...prev.termStructure,
                                        [term]: { ...dates, end: e.target.value }
                                      }
                                    }))}
                                    className="text-xs"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Step 3: Learning Framework */}
                    {activeStep === 3 && (
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <Label>Big Ideas & Key Concepts</Label>
                            <Button type="button" variant="outline" size="sm" onClick={addBigIdea}>
                              Add Big Idea
                            </Button>
                          </div>
                          <p className="text-sm text-muted-foreground mb-4">
                            Define the overarching concepts that will thread through your entire curriculum
                          </p>
                          <div className="space-y-2">
                            {planForm.bigIdeas.map((idea, index) => (
                              <div key={index} className="flex gap-2">
                                <Input
                                  placeholder={`Big idea ${index + 1} (e.g., "Mathematical reasoning and problem-solving")`}
                                  value={idea}
                                  onChange={(e) => updateBigIdea(index, e.target.value)}
                                  data-testid={`input-big-idea-${index}`}
                                />
                                {planForm.bigIdeas.length > 1 && (
                                  <Button 
                                    type="button" 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => removeBigIdea(index)}
                                  >
                                    Remove
                                  </Button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-muted/50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Curriculum Alignment Features</h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            <li>✓ Automatic exam board specification alignment</li>
                            <li>✓ Progressive skill development mapping</li>
                            <li>✓ Cross-curricular connection identification</li>
                            <li>✓ Assessment checkpoint scheduling</li>
                            <li>✓ Differentiation pathway planning</li>
                            <li>✓ Prior knowledge prerequisite checking</li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Step 4: Generate & Export */}
                    {activeStep === 4 && (
                      <div className="space-y-4">
                        <div className="bg-primary/10 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Ready to Generate Curriculum Plan</h4>
                          <p className="text-sm text-muted-foreground mb-4">
                            Your comprehensive curriculum plan will include:
                          </p>
                          <ul className="text-sm space-y-1">
                            <li>📋 Long-term plan with unit sequencing</li>
                            <li>📝 Medium-term plans for each unit</li>
                            <li>🎯 Learning objective progression</li>
                            <li>📊 Assessment schedule integration</li>
                            <li>📤 Export options: Excel, Word, PDF</li>
                          </ul>
                        </div>

                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <Button 
                              onClick={handleGenerate}
                              disabled={generateCurriculumMutation.isPending}
                              className="w-full"
                              data-testid="button-generate-curriculum"
                            >
                              {generateCurriculumMutation.isPending ? (
                                <>
                                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                                  Generating...
                                </>
                              ) : (
                                <>
                                  <Target className="w-4 h-4 mr-2" />
                                  Generate Curriculum Plan
                                </>
                              )}
                            </Button>
                            
                            <Button variant="outline" className="w-full">
                              <Upload className="w-4 h-4 mr-2" />
                              Upload Existing Scheme
                            </Button>
                          </div>
                          
                          {existingPlans && existingPlans.length > 0 && (
                            <div className="mt-6 p-4 border rounded-lg bg-green-50 dark:bg-green-900/20">
                              <h4 className="font-medium mb-3 text-green-800 dark:text-green-200">
                                📋 Your Generated Curriculum Plans
                              </h4>
                              <div className="space-y-2">
                                {existingPlans.map((plan: any) => (
                                  <div key={plan.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded border">
                                    <div>
                                      <p className="font-medium">{plan.title}</p>
                                      <p className="text-sm text-muted-foreground">
                                        {plan.subject} | {plan.examBoard} | {plan.yearGroups.join(", ")}
                                      </p>
                                    </div>
                                    <div className="flex gap-2">
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => window.open(`/api/curriculum-plans/${plan.id}/export/html`, '_blank')}
                                      >
                                        <Download className="w-3 h-3 mr-1" />
                                        HTML
                                      </Button>
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => window.open(`/api/curriculum-plans/${plan.id}/export/csv`, '_blank')}
                                      >
                                        <Download className="w-3 h-3 mr-1" />
                                        CSV
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Navigation */}
                    <div className="flex justify-between pt-6 border-t">
                      <Button 
                        variant="outline" 
                        onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
                        disabled={activeStep === 1}
                      >
                        Previous
                      </Button>
                      <Button 
                        onClick={() => setActiveStep(prev => Math.min(4, prev + 1))}
                        disabled={activeStep === 4}
                      >
                        Next
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar Information */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Department Benefits</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">School Leadership Buy-in</p>
                        <p className="text-muted-foreground">Comprehensive planning demonstrates professional curriculum design</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Consistent Delivery</p>
                        <p className="text-muted-foreground">All teachers follow the same high-quality sequenced curriculum</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Ofsted Readiness</p>
                        <p className="text-muted-foreground">Evidence of ambitious, coherent curriculum planning</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Export Options</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p className="text-muted-foreground mb-3">
                      Professional formats for school leadership and department use:
                    </p>
                    <Badge variant="outline" className="w-full justify-start">
                      <Download className="w-3 h-3 mr-1" />
                      Professional HTML Report
                    </Badge>
                    <Badge variant="outline" className="w-full justify-start">
                      <Download className="w-3 h-3 mr-1" />
                      CSV Spreadsheet Data
                    </Badge>
                    <Badge variant="outline" className="w-full justify-start">
                      <Download className="w-3 h-3 mr-1" />
                      Print-Ready Format
                    </Badge>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}