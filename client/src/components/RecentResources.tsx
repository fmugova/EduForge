import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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

  const downloadResource = (resource: any) => {
    // Create downloadable content from the resource
    let content = `${resource.title}\n`;
    content += `${'='.repeat(resource.title.length)}\n\n`;
    content += `Subject: ${resource.subject || 'Not specified'}\n`;
    content += `Type: ${resource.type.replace('_', ' ')}\n`;
    content += `Created: ${new Date(resource.createdAt).toLocaleDateString()}\n`;
    if (resource.examBoard) content += `Exam Board: ${resource.examBoard}\n`;
    if (resource.yearGroup) content += `Year Group: ${resource.yearGroup}\n`;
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
                  <h4 className="font-medium text-foreground truncate">{resource.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {resource.type.replace('_', ' ')} • Created {formatTimeAgo(resource.createdAt)}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button 
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => downloadResource(resource)}
                    data-testid={`button-download-${resource.id}`}
                    title="Download resource as document"
                  >
                    <i className="fas fa-download"></i>
                  </button>
                  <button 
                    className="text-muted-foreground hover:text-foreground"
                    data-testid={`button-share-${resource.id}`}
                  >
                    <i className="fas fa-share"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
