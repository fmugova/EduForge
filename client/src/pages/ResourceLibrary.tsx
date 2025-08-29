import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function ResourceLibrary() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const downloadResource = (resource: any) => {
    // Create downloadable content from the resource
    let content = `${resource.title}\n`;
    content += `${'='.repeat(resource.title.length)}\n\n`;
    content += `Subject: ${resource.subject || 'Not specified'}\n`;
    content += `Type: ${resource.type.replace('_', ' ')}\n`;
    content += `Created: ${new Date(resource.createdAt).toLocaleDateString()}\n`;
    if (resource.examBoard) content += `Exam Board: ${resource.examBoard}\n`;
    if (resource.yearGroup) content += `Year Group: ${resource.yearGroup}\n`;
    if (resource.description) content += `Description: ${resource.description}\n`;
    if (resource.topic) content += `Topic: ${resource.topic}\n`;
    content += `\n${'-'.repeat(50)}\n\n`;
    
    // Add resource content if available
    if (resource.content) {
      try {
        const parsedContent = typeof resource.content === 'string' ? JSON.parse(resource.content) : resource.content;
        if (parsedContent.sections) {
          parsedContent.sections.forEach((section: any, index: number) => {
            content += `Section ${index + 1}: ${section.title || section.name || `Section ${index + 1}`}\n`;
            content += `${'-'.repeat(30)}\n`;
            if (section.content) content += `${section.content}\n\n`;
            if (section.activities && section.activities.length > 0) {
              content += `Activities:\n`;
              section.activities.forEach((activity: any, actIndex: number) => {
                content += `${actIndex + 1}. ${activity.title || activity.description || activity}\n`;
              });
              content += `\n`;
            }
          });
        } else if (parsedContent.questions) {
          content += `Questions:\n\n`;
          parsedContent.questions.forEach((q: any, index: number) => {
            content += `${index + 1}. ${q.question || q.text}\n`;
            if (q.options) {
              q.options.forEach((opt: any, optIndex: number) => {
                content += `   ${String.fromCharCode(97 + optIndex)}) ${opt}\n`;
              });
            }
            if (q.answer) content += `   Answer: ${q.answer}\n`;
            content += `\n`;
          });
        } else {
          content += JSON.stringify(parsedContent, null, 2);
        }
      } catch (e) {
        content += resource.content;
      }
    }
    
    // Create and download file
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${resource.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    subject: "all",
    type: "all",
    examBoard: "all",
    yearGroup: "all"
  });

  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== "all") params.append(key, value);
  });
  const queryString = params.toString();
  const { data: resources = [], isLoading } = useQuery({
    queryKey: [`/api/resources${queryString ? `?${queryString}` : ''}`],
  });

  const shareResourceMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      const response = await apiRequest("POST", `/api/resources/${resourceId}/share`, {});
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Resource Shared",
        description: "Resource has been made public and can be shared with others",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    },
    onError: (error) => {
      toast({
        title: "Share Failed",
        description: error.message || "Failed to share resource",
        variant: "destructive",
      });
    },
  });

  const deleteResourceMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      await apiRequest("DELETE", `/api/resources/${resourceId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Resource Deleted",
        description: "Resource has been permanently deleted",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete resource",
        variant: "destructive",
      });
    },
  });

  const generateLessonPlanMutation = useMutation({
    mutationFn: async (presentationId: string) => {
      const response = await apiRequest("POST", "/api/generate/lesson-from-presentation", {
        presentationId
      });
      return await response.json();
    },
    onSuccess: (data) => {
      if (isUnauthorizedError(data)) {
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
      toast({
        title: "Lesson Plan Generated",
        description: "A new lesson plan has been created based on your presentation",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate lesson plan from presentation",
        variant: "destructive",
      });
    },
  });

  const differentiateResourceMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      const response = await apiRequest("POST", "/api/generate/differentiate", {
        resourceId
      });
      return await response.json();
    },
    onSuccess: (data) => {
      if (isUnauthorizedError(data)) {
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
      toast({
        title: "Differentiated Versions Created",
        description: "Foundation, Core, and Extension versions have been generated for all ability levels",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resources"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Differentiation Failed",
        description: error.message || "Failed to generate differentiated versions",
        variant: "destructive",
      });
    },
  });

  const filteredResources = (resources as any[]).filter((resource: any) => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.topic?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = filters.subject === "all" || resource.subject === filters.subject;
    const matchesType = filters.type === "all" || resource.type === filters.type;
    const matchesExamBoard = filters.examBoard === "all" || resource.examBoard === filters.examBoard;
    const matchesYearGroup = filters.yearGroup === "all" || resource.yearGroup === filters.yearGroup;
    
    return matchesSearch && matchesSubject && matchesType && matchesExamBoard && matchesYearGroup;
  });

  const getResourceTypeIcon = (type: string) => {
    const icons = {
      presentation: "fas fa-presentation",
      worksheet: "fas fa-file-alt",
      quiz: "fas fa-question-circle",
      exam_paper: "fas fa-exam",
      lesson_plan: "fas fa-clipboard-list"
    };
    return icons[type as keyof typeof icons] || "fas fa-file";
  };

  const getResourceTypeColor = (type: string) => {
    const colors = {
      presentation: "bg-primary text-primary-foreground",
      worksheet: "bg-secondary text-secondary-foreground",
      quiz: "bg-accent text-accent-foreground",
      exam_paper: "bg-chart-4 text-white",
      lesson_plan: "bg-chart-5 text-white"
    };
    return colors[type as keyof typeof colors] || "bg-muted text-muted-foreground";
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background" data-testid="resource-library-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Resource Library" description="Manage and organize your teaching resources" />
        
        <main className="flex-1 overflow-auto p-6">
          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search resources by title, topic, or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search"
                  className="w-full"
                />
              </div>
              <Button data-testid="button-new-resource">
                <i className="fas fa-plus mr-2"></i>
                New Resource
              </Button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Select value={filters.subject} onValueChange={(value) => 
                setFilters(prev => ({ ...prev, subject: value }))
              }>
                <SelectTrigger data-testid="filter-subject">
                  <SelectValue placeholder="All Subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  <SelectItem value="Mathematics">Mathematics</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Science">Science</SelectItem>
                  <SelectItem value="Physics">Physics</SelectItem>
                  <SelectItem value="Chemistry">Chemistry</SelectItem>
                  <SelectItem value="Biology">Biology</SelectItem>
                  <SelectItem value="History">History</SelectItem>
                  <SelectItem value="Geography">Geography</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filters.type} onValueChange={(value) => 
                setFilters(prev => ({ ...prev, type: value }))
              }>
                <SelectTrigger data-testid="filter-type">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="presentation">Presentations</SelectItem>
                  <SelectItem value="worksheet">Worksheets</SelectItem>
                  <SelectItem value="quiz">Quizzes</SelectItem>
                  <SelectItem value="exam_paper">Exam Papers</SelectItem>
                  <SelectItem value="lesson_plan">Lesson Plans</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filters.examBoard} onValueChange={(value) => 
                setFilters(prev => ({ ...prev, examBoard: value }))
              }>
                <SelectTrigger data-testid="filter-exam-board">
                  <SelectValue placeholder="All Exam Boards" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Exam Boards</SelectItem>
                  <SelectItem value="AQA">AQA</SelectItem>
                  <SelectItem value="Edexcel">Edexcel</SelectItem>
                  <SelectItem value="OCR">OCR</SelectItem>
                  <SelectItem value="WJEC">WJEC</SelectItem>
                  <SelectItem value="CIE">CIE</SelectItem>
                  <SelectItem value="IB">IB</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filters.yearGroup} onValueChange={(value) => 
                setFilters(prev => ({ ...prev, yearGroup: value }))
              }>
                <SelectTrigger data-testid="filter-year-group">
                  <SelectValue placeholder="All Year Groups" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Year Groups</SelectItem>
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

          {/* Resources Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-folder-open text-muted-foreground text-3xl"></i>
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No resources found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || Object.values(filters).some(f => f) 
                  ? "Try adjusting your search or filters" 
                  : "Start by creating your first resource"}
              </p>
              <Button data-testid="button-create-first">
                <i className="fas fa-plus mr-2"></i>
                Create Resource
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((resource: any) => (
                <Card key={resource.id} className="hover:shadow-lg transition-shadow" data-testid={`resource-card-${resource.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getResourceTypeColor(resource.type)}`}>
                          <i className={`${getResourceTypeIcon(resource.type)}`}></i>
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">{resource.title}</CardTitle>
                          <p className="text-sm text-muted-foreground">{resource.subject}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {resource.type.replace('_', ' ')}
                      </Badge>
                      {resource.examBoard && (
                        <Badge variant="outline" className="text-xs">
                          {resource.examBoard}
                        </Badge>
                      )}
                      {resource.yearGroup && (
                        <Badge variant="outline" className="text-xs">
                          {resource.yearGroup}
                        </Badge>
                      )}
                      {resource.isPublic && (
                        <Badge className="text-xs bg-green-100 text-green-800">
                          Public
                        </Badge>
                      )}
                      {resource.metadata?.differentiationLevel && (
                        <Badge className={`text-xs ${
                          resource.metadata.differentiationLevel === 'foundation' ? 'bg-blue-100 text-blue-800' :
                          resource.metadata.differentiationLevel === 'core' ? 'bg-orange-100 text-orange-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {resource.metadata.differentiationLevel.charAt(0).toUpperCase() + resource.metadata.differentiationLevel.slice(1)}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                      {resource.description || resource.topic || "No description available"}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                      <span>Created {new Date(resource.createdAt).toLocaleDateString()}</span>
                      {resource.updatedAt !== resource.createdAt && (
                        <span>Updated {new Date(resource.updatedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex gap-2 flex-wrap">
                        <Button size="sm" variant="outline" data-testid={`button-view-${resource.id}`}>
                          <i className="fas fa-eye mr-1"></i>
                          View
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => shareResourceMutation.mutate(resource.id)}
                          disabled={shareResourceMutation.isPending}
                          data-testid={`button-share-${resource.id}`}
                        >
                          <i className="fas fa-share mr-1"></i>
                          Share
                        </Button>
                        {resource.type === 'presentation' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => generateLessonPlanMutation.mutate(resource.id)}
                            disabled={generateLessonPlanMutation.isPending}
                            data-testid={`button-generate-lesson-${resource.id}`}
                            title="Generate lesson plan from this presentation"
                          >
                            <i className="fas fa-clipboard-list mr-1"></i>
                            Lesson Plan
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => differentiateResourceMutation.mutate(resource.id)}
                          disabled={differentiateResourceMutation.isPending}
                          data-testid={`button-differentiate-${resource.id}`}
                          title="Generate Foundation, Core, and Extension versions for all ability levels"
                        >
                          <i className="fas fa-layer-group mr-1"></i>
                          Differentiate
                        </Button>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => downloadResource(resource)}
                          data-testid={`button-download-${resource.id}`}
                          title="Download resource as document"
                        >
                          <i className="fas fa-download"></i>
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => deleteResourceMutation.mutate(resource.id)}
                          disabled={deleteResourceMutation.isPending}
                          data-testid={`button-delete-${resource.id}`}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
