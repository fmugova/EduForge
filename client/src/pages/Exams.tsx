import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Exams() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  
  const { data: resources = [], isLoading: resourcesLoading } = useQuery<any[]>({
    queryKey: ["/api/resources", "exam_paper"],
    enabled: isAuthenticated,
  });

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
    <div className="flex h-screen overflow-hidden bg-background" data-testid="exams-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Exam Papers" description="Generate formal exam papers and mock assessments" />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <i className="fas fa-file-contract text-chart-4"></i>
                  Exam Paper Generator
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Create formal exam papers based on past paper trends and exam board specifications. 
                  Perfect for mock exams, end-of-topic tests, and predicted exam papers.
                </p>
                <Button 
                  onClick={() => navigate("/generator?type=exam_paper")}
                  data-testid="button-create-exam"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Create New Exam Paper
                </Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-chart-line text-3xl text-primary mb-3"></i>
                  <h3 className="font-semibold mb-2">Past Paper Analysis</h3>
                  <p className="text-sm text-muted-foreground">Based on historical exam trends</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-bookmark text-3xl text-secondary mb-3"></i>
                  <h3 className="font-semibold mb-2">Exam Board Aligned</h3>
                  <p className="text-sm text-muted-foreground">Follows official specifications</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-award text-3xl text-accent mb-3"></i>
                  <h3 className="font-semibold mb-2">Mark Schemes</h3>
                  <p className="text-sm text-muted-foreground">Detailed marking criteria included</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Exam Papers</span>
                  <Button variant="outline" size="sm" onClick={() => navigate("/resources")}>
                    View All Resources
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {resourcesLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center space-x-4">
                        <Skeleton className="h-12 w-12 rounded" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (() => {
                  const examPapers = resources.filter((r: any) => r.resourceType === "exam_paper");
                  return examPapers.length > 0 ? (
                    <div className="space-y-3">
                      {examPapers.slice(0, 5).map((resource: any) => (
                        <div key={resource.id} className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-chart-4/10 rounded flex items-center justify-center">
                              <i className="fas fa-file-contract text-chart-4"></i>
                            </div>
                            <div>
                              <h4 className="font-medium">{resource.title}</h4>
                              <p className="text-sm text-muted-foreground">{resource.subject} • {resource.yearGroup}</p>
                            </div>
                          </div>
                          <Badge variant="secondary">{new Date(resource.createdAt).toLocaleDateString()}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <i className="fas fa-file-contract text-4xl mb-3 opacity-50"></i>
                      <p className="mb-3">No exam papers yet. Create your first one!</p>
                      <button 
                        onClick={() => navigate("/generator?type=exam_paper")}
                        className="text-primary hover:underline font-medium"
                      >
                        Get Started →
                      </button>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
