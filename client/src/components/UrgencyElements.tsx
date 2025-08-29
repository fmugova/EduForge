import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CountdownTimerProps {
  initialMinutes?: number;
  title?: string;
  description?: string;
  variant?: "default" | "compact" | "floating";
}

// Countdown timer for limited-time offers
export function CountdownTimer({ 
  initialMinutes = 30, 
  title = "Limited Time Offer",
  description = "Special pricing ends soon",
  variant = "default"
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (variant === "compact") {
    return (
      <div className="flex items-center space-x-3 text-sm" data-testid="countdown-compact">
        <Badge variant="destructive" className="animate-pulse">
          ⏰ {formatTime(timeLeft)}
        </Badge>
        <span className="text-muted-foreground">{description}</span>
      </div>
    );
  }

  if (variant === "floating") {
    return (
      <div className="fixed bottom-4 right-4 z-50" data-testid="countdown-floating">
        <Card className="w-64 shadow-lg border-orange-200 bg-orange-50 dark:bg-orange-900/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{title}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
              </div>
              <div className="text-xl font-mono font-bold text-orange-600">
                {formatTime(timeLeft)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto border-orange-200 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20" data-testid="countdown-default">
      <CardContent className="p-6 text-center">
        <h4 className="font-bold text-lg mb-2">{title}</h4>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        <div className="text-3xl font-mono font-bold text-orange-600 mb-2">
          {formatTime(timeLeft)}
        </div>
        <p className="text-xs text-muted-foreground">
          Minutes remaining
        </p>
      </CardContent>
    </Card>
  );
}

// Scarcity indicator showing limited availability
interface ScarcityIndicatorProps {
  remainingSpots?: number;
  totalSpots?: number;
  title?: string;
  description?: string;
  variant?: "default" | "compact" | "banner";
}

export function ScarcityIndicator({
  remainingSpots = 23,
  totalSpots = 100,
  title = "Limited Availability",
  description = "Premium access spots remaining",
  variant = "default"
}: ScarcityIndicatorProps) {
  const percentage = ((totalSpots - remainingSpots) / totalSpots) * 100;

  if (variant === "compact") {
    return (
      <div className="flex items-center space-x-3 text-sm" data-testid="scarcity-compact">
        <Badge variant="outline" className="border-red-200 text-red-700">
          Only {remainingSpots} left
        </Badge>
        <span className="text-muted-foreground">{description}</span>
      </div>
    );
  }

  if (variant === "banner") {
    return (
      <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-2 px-4 text-center text-sm" data-testid="scarcity-banner">
        <span className="font-semibold">⚡ {title}:</span> Only {remainingSpots} {description} - Secure your spot now!
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto border-red-200 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20" data-testid="scarcity-default">
      <CardContent className="p-6">
        <div className="text-center mb-4">
          <h4 className="font-bold text-lg text-red-700 dark:text-red-400">{title}</h4>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span>Spots taken:</span>
            <span className="font-semibold">{totalSpots - remainingSpots}/{totalSpots}</span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-red-500 to-orange-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          
          <div className="text-center">
            <p className="text-lg font-bold text-red-600">
              Only {remainingSpots} spots remaining!
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Social proof with live activity indicators
export function LiveActivity() {
  const [activities, setActivities] = useState([
    "Sarah from Manchester just created a lesson plan",
    "Michael from Birmingham downloaded resource kit",
    "Emma from Leeds started free trial",
    "David from Liverpool generated worksheet",
    "Rachel from Sheffield created assessment"
  ]);

  const [currentActivity, setCurrentActivity] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentActivity(prev => (prev + 1) % activities.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [activities.length]);

  return (
    <div className="fixed bottom-4 left-4 z-50" data-testid="live-activity">
      <Card className="w-80 shadow-lg bg-green-50 dark:bg-green-900/20 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-green-700 dark:text-green-400">
                🔥 Live Activity
              </p>
              <p className="text-xs text-muted-foreground">
                {activities[currentActivity]}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Visitor count showing popularity
interface VisitorCountProps {
  currentVisitors?: number;
  todayVisitors?: number;
  variant?: "default" | "compact";
}

export function VisitorCount({
  currentVisitors = Math.floor(Math.random() * 50) + 150,
  todayVisitors = Math.floor(Math.random() * 500) + 2000,
  variant = "default"
}: VisitorCountProps) {
  if (variant === "compact") {
    return (
      <div className="flex items-center space-x-4 text-sm text-muted-foreground" data-testid="visitor-count-compact">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>{currentVisitors} teachers online now</span>
        </div>
        <div>
          <span>{todayVisitors} visited today</span>
        </div>
      </div>
    );
  }

  return (
    <Card className="w-full max-w-sm mx-auto" data-testid="visitor-count-default">
      <CardContent className="p-6 text-center">
        <div className="flex items-center justify-center space-x-2 mb-3">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <h4 className="font-semibold text-green-700 dark:text-green-400">Live Usage</h4>
        </div>
        
        <div className="space-y-2">
          <div>
            <p className="text-2xl font-bold">{currentVisitors}</p>
            <p className="text-sm text-muted-foreground">Teachers online now</p>
          </div>
          
          <div>
            <p className="text-lg font-semibold text-primary">{todayVisitors}</p>
            <p className="text-xs text-muted-foreground">Resources created today</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Risk reversal guarantee
export function RiskReversal() {
  return (
    <Card className="w-full max-w-lg mx-auto border-green-200 bg-green-50 dark:bg-green-900/20" data-testid="risk-reversal">
      <CardContent className="p-6 text-center">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-shield-alt text-green-600 text-2xl"></i>
        </div>
        
        <h4 className="font-bold text-lg mb-2">100% Satisfaction Guarantee</h4>
        <p className="text-sm text-muted-foreground mb-4">
          Try EduGen AI risk-free. If you're not completely satisfied with the quality of resources 
          generated in your first 30 days, we'll refund every penny.
        </p>
        
        <div className="flex items-center justify-center space-x-6 text-xs text-muted-foreground">
          <div className="flex items-center space-x-1">
            <i className="fas fa-check text-green-500"></i>
            <span>30-day guarantee</span>
          </div>
          <div className="flex items-center space-x-1">
            <i className="fas fa-check text-green-500"></i>
            <span>No questions asked</span>
          </div>
          <div className="flex items-center space-x-1">
            <i className="fas fa-check text-green-500"></i>
            <span>Full refund</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Complete urgency section combining multiple elements
interface UrgencySectionProps {
  showCountdown?: boolean;
  showScarcity?: boolean;
  showLiveActivity?: boolean;
  showRiskReversal?: boolean;
}

export function UrgencySection({
  showCountdown = true,
  showScarcity = true,
  showLiveActivity = false,
  showRiskReversal = true
}: UrgencySectionProps) {
  return (
    <div className="space-y-8" data-testid="urgency-section">
      {showCountdown && (
        <CountdownTimer 
          title="Special Launch Pricing"
          description="Save 50% on your first month"
        />
      )}
      
      {showScarcity && (
        <ScarcityIndicator 
          remainingSpots={17}
          totalSpots={100}
          title="Limited Beta Access"
          description="early access spots"
        />
      )}
      
      {showRiskReversal && <RiskReversal />}
      
      {showLiveActivity && <LiveActivity />}
    </div>
  );
}