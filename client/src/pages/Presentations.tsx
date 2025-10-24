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

export default function Presentations() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  
  const { data: resources = [], isLoading: resourcesLoading } = useQuery<any[]>({
    queryKey: ["/api/resources", "presentation"],
    enabled: isAuthenticated,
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
    <div className="flex h-screen overflow-hidden bg-background" data-testid="presentations-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="PowerPoint Presentations" description="Create engaging presentations with AI assistance" />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <i className="fas fa-presentation text-primary"></i>
                  PowerPoint Presentations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Generate curriculum-aligned PowerPoint presentations with Do Now activities, guided practice, 
                  independent work, and exit tickets. Perfect for structured lessons that engage students.
                </p>
                <Button 
                  onClick={() => navigate("/generator?type=presentation")}
                  data-testid="button-create-presentation"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Create New Presentation
                </Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-play-circle text-3xl text-primary mb-3"></i>
                  <h3 className="font-semibold mb-2">Do Now Activities</h3>
                  <p className="text-sm text-muted-foreground">Start lessons with engaging starter activities</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-users text-3xl text-secondary mb-3"></i>
                  <h3 className="font-semibold mb-2">Guided Practice</h3>
                  <p className="text-sm text-muted-foreground">Teacher-led examples and explanations</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-user-check text-3xl text-accent mb-3"></i>
                  <h3 className="font-semibold mb-2">Exit Tickets</h3>
                  <p className="text-sm text-muted-foreground">Quick assessments to check understanding</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Presentations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Presentations</span>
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
                  const presentations = resources.filter((r: any) => r.resourceType === "presentation");
                  return presentations.length > 0 ? (
                    <div className="space-y-3">
                      {presentations.slice(0, 5).map((resource: any) => (
                        <div key={resource.id} className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center">
                              <i className="fas fa-presentation text-primary"></i>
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
                      <i className="fas fa-presentation text-4xl mb-3 opacity-50"></i>
                      <p className="mb-3">No presentations yet. Create your first one!</p>
                      <button 
                        onClick={() => navigate("/generator?type=presentation")}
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