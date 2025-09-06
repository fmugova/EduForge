import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Clock, Target, BookOpen, Lightbulb, Scale, Rocket, Download } from "lucide-react";

interface BloomsResultsDisplayProps {
  bloomsData: any;
  resourceId: string;
}

export default function BloomsResultsDisplay({ bloomsData, resourceId }: BloomsResultsDisplayProps) {
  const [expandedLevels, setExpandedLevels] = useState<string[]>(['remember']);

  const toggleLevel = (level: string) => {
    setExpandedLevels(prev => 
      prev.includes(level) 
        ? prev.filter(l => l !== level)
        : [...prev, level]
    );
  };

  const expandAll = () => {
    setExpandedLevels(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']);
  };

  const collapseAll = () => {
    setExpandedLevels([]);
  };

  const levelConfig = {
    remember: {
      icon: BookOpen,
      color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      order: "Lower-order thinking"
    },
    understand: {
      icon: Lightbulb,
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      order: "Lower-order thinking"
    },
    apply: {
      icon: Target,
      color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      order: "Higher-order thinking"
    },
    analyze: {
      icon: Scale,
      color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      order: "Higher-order thinking"
    },
    evaluate: {
      icon: Scale,
      color: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      order: "Higher-order thinking"
    },
    create: {
      icon: Rocket,
      color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      order: "Higher-order thinking"
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'foundation': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'core': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'extension': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (!bloomsData.bloomsLevels) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">No Bloom's taxonomy data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                🎯 Bloom's Taxonomy Questions
                <Badge variant="outline">{bloomsData.totalQuestions || 0} Questions</Badge>
              </CardTitle>
              <p className="text-muted-foreground mt-1">
                {bloomsData.topic} • {bloomsData.subject} • {bloomsData.yearGroup}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={expandAll}>
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAll}>
                Collapse All
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Bloom's Levels */}
      <div className="space-y-4">
        {Object.entries(bloomsData.bloomsLevels).map(([levelKey, levelData]: [string, any]) => {
          const config = levelConfig[levelKey as keyof typeof levelConfig];
          const IconComponent = config?.icon || Target;
          const isExpanded = expandedLevels.includes(levelKey);

          return (
            <Card key={levelKey} className="overflow-hidden">
              <Collapsible open={isExpanded} onOpenChange={() => toggleLevel(levelKey)}>
                <CollapsibleTrigger asChild>
                  <CardHeader className="hover:bg-muted/50 cursor-pointer transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <IconComponent className="w-5 h-5" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold capitalize">{levelKey}</h3>
                            <Badge className={config?.color}>
                              {config?.order}
                            </Badge>
                            <Badge variant="outline">
                              {levelData.questions?.length || 0} questions
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {levelData.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      {levelData.questions?.map((question: any, index: number) => (
                        <div key={index} className="p-4 border rounded-lg bg-muted/20">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div className="flex-1">
                              <h4 className="font-medium mb-2">Question {index + 1}</h4>
                              <p className="text-sm leading-relaxed">{question.question}</p>
                            </div>
                            <div className="flex flex-col gap-2 items-end">
                              {question.difficulty && (
                                <Badge className={getDifficultyColor(question.difficulty)}>
                                  {question.difficulty}
                                </Badge>
                              )}
                              {question.estimatedTime && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Clock className="w-3 h-3" />
                                  {question.estimatedTime}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mb-3">
                            {question.bloomsVerb && (
                              <Badge variant="outline" className="text-xs">
                                Key verb: {question.bloomsVerb}
                              </Badge>
                            )}
                          </div>
                          
                          {question.markScheme && (
                            <div className="mt-3 p-3 bg-green-50 dark:bg-green-950/50 rounded border border-green-200 dark:border-green-800">
                              <h5 className="text-xs font-medium text-green-800 dark:text-green-200 mb-1">
                                Marking Guidance
                              </h5>
                              <p className="text-xs text-green-700 dark:text-green-300">
                                {question.markScheme}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}
      </div>

      {/* Assessment Guidance */}
      {bloomsData.assessmentGuidance && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Assessment Guidance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {bloomsData.assessmentGuidance.progressionNotes && (
              <div>
                <h4 className="font-medium mb-2">📈 Progression Notes</h4>
                <p className="text-sm text-muted-foreground">
                  {bloomsData.assessmentGuidance.progressionNotes}
                </p>
              </div>
            )}
            
            {bloomsData.assessmentGuidance.differentiationTips && (
              <div>
                <h4 className="font-medium mb-2">🎯 Differentiation Tips</h4>
                <p className="text-sm text-muted-foreground">
                  {bloomsData.assessmentGuidance.differentiationTips}
                </p>
              </div>
            )}
            
            {bloomsData.assessmentGuidance.extensionActivities && (
              <div>
                <h4 className="font-medium mb-2">🚀 Extension Activities</h4>
                <p className="text-sm text-muted-foreground">
                  {bloomsData.assessmentGuidance.extensionActivities}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}