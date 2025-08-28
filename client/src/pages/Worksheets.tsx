import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Worksheets() {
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
    <div className="flex h-screen overflow-hidden bg-background" data-testid="worksheets-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Worksheets" description="Generate practice worksheets with differentiated tasks" />
        
        <main className="flex-1 overflow-auto p-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <i className="fas fa-file-alt text-secondary"></i>
                  Worksheet Builder
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Create differentiated worksheets with varied difficulty levels, clear instructions, 
                  and answer keys. Perfect for independent practice and homework assignments.
                </p>
                <Button data-testid="button-create-worksheet">
                  <i className="fas fa-plus mr-2"></i>
                  Create New Worksheet
                </Button>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-layer-group text-3xl text-primary mb-3"></i>
                  <h3 className="font-semibold mb-2">Differentiated Tasks</h3>
                  <p className="text-sm text-muted-foreground">Multiple difficulty levels for all abilities</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-key text-3xl text-secondary mb-3"></i>
                  <h3 className="font-semibold mb-2">Answer Keys</h3>
                  <p className="text-sm text-muted-foreground">Complete solutions and marking schemes</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <i className="fas fa-clipboard-list text-3xl text-accent mb-3"></i>
                  <h3 className="font-semibold mb-2">Step-by-Step</h3>
                  <p className="text-sm text-muted-foreground">Clear instructions and worked examples</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}