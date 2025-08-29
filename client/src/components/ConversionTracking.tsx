import { useEffect } from 'react';

interface ConversionEvent {
  action: 'page_view' | 'sign_up' | 'generate_lead' | 'trial_start' | 'purchase' | 'resource_generated';
  value?: number;
  currency?: string;
  content_type?: string;
  item_id?: string;
  custom_parameters?: Record<string, any>;
}

// Google Ads conversion tracking utility
export function trackConversion(event: ConversionEvent) {
  // Google Analytics 4 / Google Ads tracking
  if (typeof gtag !== 'undefined') {
    const { action, value = 0, currency = 'GBP', ...otherParams } = event;
    
    gtag('event', action, {
      value: value,
      currency: currency,
      ...otherParams,
      timestamp: Date.now(),
      page_location: window.location.href,
      page_title: document.title
    });
  }

  // Facebook Pixel tracking (if implemented)
  if (typeof fbq !== 'undefined') {
    const facebookEvents = {
      'sign_up': 'CompleteRegistration',
      'generate_lead': 'Lead',
      'trial_start': 'StartTrial',
      'purchase': 'Purchase',
      'resource_generated': 'ViewContent'
    };
    
    const fbEvent = facebookEvents[event.action as keyof typeof facebookEvents];
    if (fbEvent) {
      fbq('track', fbEvent, {
        value: event.value,
        currency: event.currency,
        content_type: event.content_type
      });
    }
  }

  // Console logging for debugging
  if (process.env.NODE_ENV === 'development') {
    console.log('Conversion tracked:', event);
  }
}

// Hook for page view tracking
export function usePageViewTracking() {
  useEffect(() => {
    trackConversion({
      action: 'page_view',
      content_type: 'landing_page'
    });
  }, []);
}

// Enhanced analytics for ad campaign attribution
export function trackAdCampaign() {
  const urlParams = new URLSearchParams(window.location.search);
  
  // Sanitize URL parameters to prevent potential issues
  const sanitizeParam = (param: string | null): string | null => {
    if (!param) return null;
    // Remove potentially dangerous characters and limit length
    return param.replace(/[<>'"&]/g, '').slice(0, 100);
  };
  
  const utmSource = sanitizeParam(urlParams.get('utm_source'));
  const utmMedium = sanitizeParam(urlParams.get('utm_medium'));
  const utmCampaign = sanitizeParam(urlParams.get('utm_campaign'));
  const gclid = sanitizeParam(urlParams.get('gclid')); // Google Click ID

  if (gclid || utmSource === 'google') {
    // Track Google Ads traffic
    trackConversion({
      action: 'page_view',
      custom_parameters: {
        traffic_source: 'google_ads',
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        gclid: gclid
      }
    });

    // Store attribution data in localStorage for later conversion attribution
    localStorage.setItem('ad_attribution', JSON.stringify({
      source: 'google_ads',
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      gclid: gclid,
      landing_time: Date.now()
    }));
  }
}

// Enhanced conversion tracking with attribution
export function trackConversionWithAttribution(event: ConversionEvent) {
  const attribution = localStorage.getItem('ad_attribution');
  let attributionData = {};
  
  if (attribution) {
    try {
      attributionData = JSON.parse(attribution);
    } catch (e) {
      console.warn('Failed to parse attribution data');
    }
  }

  trackConversion({
    ...event,
    custom_parameters: {
      ...event.custom_parameters,
      ...attributionData
    }
  });
}

// A/B Testing utility for landing page optimization
export function useABTest(testName: string, variants: string[]) {
  const getVariant = () => {
    let variant = localStorage.getItem(`ab_test_${testName}`);
    
    if (!variant) {
      // Assign random variant
      variant = variants[Math.floor(Math.random() * variants.length)];
      localStorage.setItem(`ab_test_${testName}`, variant);
      
      // Track A/B test assignment
      trackConversion({
        action: 'page_view',
        custom_parameters: {
          ab_test: testName,
          ab_variant: variant
        }
      });
    }
    
    return variant;
  };

  return getVariant();
}

// Component for tracking button clicks and form submissions
interface TrackingWrapperProps {
  eventAction: ConversionEvent['action'];
  eventValue?: number;
  contentType?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

export function TrackingWrapper({ 
  eventAction, 
  eventValue, 
  contentType, 
  children, 
  onClick 
}: TrackingWrapperProps) {
  const handleClick = () => {
    trackConversionWithAttribution({
      action: eventAction,
      value: eventValue,
      content_type: contentType
    });
    
    if (onClick) {
      onClick();
    }
  };

  return (
    <div onClick={handleClick}>
      {children}
    </div>
  );
}

// Lead scoring for Google Ads optimization
export function calculateLeadScore(userData: {
  email?: string;
  subject?: string;
  yearGroup?: string;
  school?: string;
}) {
  let score = 0;
  
  // Higher score for specific subjects (high-value keywords)
  const highValueSubjects = ['mathematics', 'physics', 'chemistry', 'biology'];
  if (userData.subject && highValueSubjects.includes(userData.subject.toLowerCase())) {
    score += 20;
  }
  
  // Higher score for senior year groups
  const seniorYears = ['year 10', 'year 11', 'year 12', 'year 13'];
  if (userData.yearGroup && seniorYears.includes(userData.yearGroup.toLowerCase())) {
    score += 15;
  }
  
  // School email domain indicates teacher authenticity
  if (userData.email && (userData.email.includes('.sch.') || userData.email.includes('.edu'))) {
    score += 25;
  }
  
  return Math.min(score, 100); // Cap at 100
}

// Declare global gtag and fbq for TypeScript
declare global {
  function gtag(...args: any[]): void;
  function fbq(...args: any[]): void;
}