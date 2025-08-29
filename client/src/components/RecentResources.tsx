import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { downloadAsText, downloadAsPDF, downloadAsWord, downloadAsPowerPoint } from "@/lib/simpleDownload";
import { sanitizeTitle, sanitizeText } from "@/lib/sanitization";

export default function RecentResources() {
  const { data: resources = [], isLoading } = useQuery({
    queryKey: ["/api/resources?limit=5"],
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
      presentation: "bg-primary/10 text-primary",
      worksheet: "bg-secondary/10 text-secondary",
      quiz: "bg-accent/10 text-accent",
      exam_paper: "bg-chart-4/10 text-chart-4",
      lesson_plan: "bg-chart-5/10 text-chart-5"
    };
    return colors[type as keyof typeof colors] || "bg-muted text-muted-foreground";
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "Yesterday";
    return `${Math.floor(diffInHours / 24)} days ago`;
  };


  return (
    <Card data-testid="recent-resources">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Recent Resources</CardTitle>
          <Button variant="link" className="text-primary hover:text-primary/80" data-testid="button-view-all-resources">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-3 border border-border rounded-md">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <div className="flex space-x-2">
                  <Skeleton className="w-8 h-8" />
                  <Skeleton className="w-8 h-8" />
                </div>
              </div>
            ))}
          </div>
        ) : (resources as any[]).length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-folder-open text-muted-foreground text-2xl"></i>
            </div>
            <p className="text-muted-foreground">No resources created yet</p>
            <Button className="mt-4" data-testid="button-create-first-resource">
              <i className="fas fa-plus mr-2"></i>
              Create First Resource
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {(resources as any[]).map((resource: any) => (
              <div 
                key={resource.id} 
                className="flex items-center space-x-4 p-3 border border-border rounded-md hover:bg-muted transition-colors"
                data-testid={`recent-resource-${resource.id}`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getResourceTypeColor(resource.type)}`}>
                  <i className={getResourceTypeIcon(resource.type)}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground truncate">{sanitizeTitle(resource.title)}</h4>
                  <p className="text-sm text-muted-foreground">
                    {sanitizeText(resource.type.replace('_', ' '))} • Created {formatTimeAgo(resource.createdAt)}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        size="sm"
                        variant="outline"
                        data-testid={`button-download-${resource.id}`}
                        title="Download resource"
                        className="px-3 py-1 text-xs"
                      >
                        📥 Download
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => downloadAsPDF(resource)}>
                        📄 Download as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => downloadAsWord(resource)}>
                        📝 Download as Word
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => downloadAsPowerPoint(resource)}>
                        📊 Download as PowerPoint
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => downloadAsText(resource)}>
                        📋 Download as Text
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { console.log('Resource data:', resource); alert('Resource content available in console'); }}>
                        🔍 Debug Resource
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button 
                    size="sm"
                    variant="ghost"
                    data-testid={`button-share-${resource.id}`}
                    title="Share resource"
                    className="px-3 py-1 text-xs"
                  >
                    📤 Share
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
