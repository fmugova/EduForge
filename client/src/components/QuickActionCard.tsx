import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuickActionCardProps {
  icon: string;
  title: string;
  description: string;
  color: "primary" | "secondary" | "accent" | "chart-4";
  onClick: () => void;
  buttonText: string;
  "data-testid"?: string;
}

export default function QuickActionCard({ 
  icon, 
  title, 
  description, 
  color, 
  onClick, 
  buttonText,
  "data-testid": testId 
}: QuickActionCardProps) {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary", 
    accent: "bg-accent/10 text-accent",
    "chart-4": "bg-chart-4/10 text-chart-4"
  };

  const buttonColorClasses = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90",
    accent: "bg-accent text-accent-foreground hover:bg-accent/90",
    "chart-4": "bg-chart-4 text-white hover:opacity-90"
  };

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={testId}>
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex items-start space-x-4 mb-4 flex-1">
          <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0", colorClasses[color])}>
            <i className={`${icon} text-xl`}></i>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground mb-1">{title}</h3>
            <p className="text-sm text-muted-foreground leading-tight">{description}</p>
          </div>
        </div>
        <Button 
          className={cn("w-full mt-auto", buttonColorClasses[color])} 
          onClick={onClick}
          data-testid={`button-${title.toLowerCase().replace(/\s+/g, '-')}`}
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
