import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function AnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState("week");

  const { data: analytics = {}, isLoading } = useQuery({
    queryKey: [`/api/analytics?timeframe=${timeframe}`],
  });

  const resourceTypes = [
    { key: "presentation", label: "PowerPoint Presentations", color: "bg-primary" },
    { key: "worksheet", label: "Worksheets", color: "bg-secondary" },
    { key: "quiz", label: "Quizzes", color: "bg-accent" },
    { key: "exam_paper", label: "Exam Papers", color: "bg-chart-4" },
    { key: "lesson_plan", label: "Lesson Plans", color: "bg-chart-5" },
  ];

  const getPercentage = (count: number, total: number) => {
    return total > 0 ? Math.round((count / total) * 100) : 0;
  };

  const totalResources = (analytics as any)?.resourcesCreated || 0;

  return (
    <Card data-testid="analytics-dashboard">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Usage Analytics</CardTitle>
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-32" data-testid="select-timeframe">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="term">This Term</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="text-center">
                  <Skeleton className="h-8 w-16 mx-auto mb-2" />
                  <Skeleton className="h-4 w-20 mx-auto" />
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-2 w-full" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="stat-resources-created">
                  {(analytics as any)?.resourcesCreated || 0}
                </div>
                <div className="text-sm text-muted-foreground">Resources Created</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary" data-testid="stat-ai-generations">
                  {(analytics as any)?.generationsUsed || 0}
                </div>
                <div className="text-sm text-muted-foreground">AI Generations</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-accent" data-testid="stat-shared-resources">
                  {(analytics as any)?.resourcesShared || 0}
                </div>
                <div className="text-sm text-muted-foreground">Shared Resources</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-chart-4" data-testid="stat-time-saved">
                  {(analytics as any)?.generationsUsed ? Math.round((analytics as any).generationsUsed * 0.89) : 0}%
                </div>
                <div className="text-sm text-muted-foreground">Time Saved</div>
              </div>
            </div>
            
            <div className="space-y-3">
              {resourceTypes.map((type) => {
                const count = (analytics as any)?.resourcesByType?.[type.key] || 0;
                const percentage = getPercentage(count, totalResources);
                
                return (
                  <div key={type.key}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-foreground">{type.label}</span>
                      <span className="text-sm font-medium text-muted-foreground" data-testid={`count-${type.key}`}>
                        {count}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${type.color}`} 
                        style={{ width: `${percentage}%` }}
                        data-testid={`progress-${type.key}`}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
