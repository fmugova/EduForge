import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Presentations() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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
                <Button data-testid="button-create-presentation">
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
          </div>
        </main>
      </div>
    </div>
  );
}