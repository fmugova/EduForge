import { useRoute } from 'wouter';
import { ScienceLanding, MathematicsLanding, EnglishLanding } from '@/components/SubjectLandingPages';
import { trackConversionWithAttribution } from '@/components/ConversionTracking';
import { useEffect } from 'react';

export default function SubjectLanding() {
  const [match, params] = useRoute('/subject/:subject');
  
  useEffect(() => {
    if (match && params?.subject) {
      // Track subject-specific landing page views for Google Ads
      trackConversionWithAttribution({
        action: 'page_view',
        content_type: 'subject_landing',
        custom_parameters: {
          subject: params.subject,
          landing_page_type: 'subject_specific'
        }
      });
    }
  }, [match, params]);

  if (!match || !params?.subject) {
    return <div>Subject not found</div>;
  }

  // Sanitize subject parameter to prevent XSS
  const sanitizeSubject = (subject: string): string => {
    return subject.replace(/[<>'"&]/g, '').trim();
  };

  const subject = params.subject.toLowerCase();
  const safeSubject = sanitizeSubject(params.subject);

  switch (subject) {
    case 'science':
    case 'biology':
    case 'chemistry':
    case 'physics':
      return <ScienceLanding />;
    
    case 'mathematics':
    case 'maths':
    case 'math':
      return <MathematicsLanding />;
    
    case 'english':
    case 'english-language':
    case 'english-literature':
      return <EnglishLanding />;
    
    default:
      // Generic subject landing page fallback
      return (
        <div className="min-h-screen bg-background">
          <div className="container mx-auto px-6 py-24 text-center">
            <h1 className="text-4xl font-bold mb-6">
              Create {safeSubject} Resources with AI
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Generate curriculum-aligned teaching resources for {safeSubject} in seconds.
            </p>
            <button 
              onClick={() => {
                trackConversionWithAttribution({
                  action: 'sign_up',
                  value: 25,
                  content_type: 'generic_subject_landing'
                });
                window.location.href = "/api/login";
              }}
              className="bg-primary text-primary-foreground px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary/90"
            >
              Get Started Free
            </button>
          </div>
        </div>
      );
  }
}