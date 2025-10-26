
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function SubscriptionBanner() {
  const { toast } = useToast();
  const { data: subscriptionStatus } = useQuery({
    queryKey: ["/api/subscription/status"],
    refetchInterval: 60000, // Check every minute
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/subscription/create-checkout");
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start checkout",
        variant: "destructive",
      });
    },
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/subscription/billing-portal");
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to open billing portal",
        variant: "destructive",
      });
    },
  });

  if (!subscriptionStatus) return null;

  const { isActive, daysRemaining, status } = subscriptionStatus;

  // Show banner if trial is ending soon (< 7 days) or expired
  if (status === 'trial' && daysRemaining <= 7 && daysRemaining > 0) {
    return (
      <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-900/20">
        <i className="fas fa-clock text-orange-500 mr-2"></i>
        <AlertTitle className="flex items-center justify-between">
          <span>Trial Ending Soon</span>
          <Badge variant="outline" className="ml-2">
            {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} remaining
          </Badge>
        </AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>
            Your free 3-month trial ends soon. Subscribe for just £5/month to continue creating amazing resources.
          </span>
          <Button 
            size="sm" 
            className="ml-4"
            onClick={() => checkoutMutation.mutate()}
            disabled={checkoutMutation.isPending}
          >
            {checkoutMutation.isPending ? 'Loading...' : 'Subscribe Now'}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!isActive) {
    return (
      <Alert className="border-red-500 bg-red-50 dark:bg-red-900/20">
        <i className="fas fa-exclamation-triangle text-red-500 mr-2"></i>
        <AlertTitle>Subscription Required</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>
            Your trial has ended. Subscribe for just £5/month to continue using EduGen AI.
          </span>
          <Button 
            size="sm" 
            className="ml-4" 
            variant="destructive"
            onClick={() => checkoutMutation.mutate()}
            disabled={checkoutMutation.isPending}
          >
            {checkoutMutation.isPending ? 'Loading...' : 'Subscribe Now - £5/month'}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // Show positive message during trial
  if (status === 'trial' && daysRemaining > 7) {
    return (
      <Alert className="border-green-500 bg-green-50 dark:bg-green-900/20">
        <i className="fas fa-check-circle text-green-500 mr-2"></i>
        <AlertTitle className="flex items-center">
          <span>Free Trial Active</span>
          <Badge variant="outline" className="ml-2">
            {daysRemaining} days remaining
          </Badge>
        </AlertTitle>
        <AlertDescription>
          You're enjoying your 3-month free trial. After that, it's just £5/month.
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
