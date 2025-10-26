import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LeadCapture } from "@/components/LeadCapture";
import { SocialProof } from "@/components/SocialProof";
import { UrgencySection, LiveActivity, VisitorCount } from "@/components/UrgencyElements";
import { usePageViewTracking, trackConversionWithAttribution, useABTest, trackAdCampaign } from "@/components/ConversionTracking";
import { useAuth } from "@/hooks/useAuth";

export default function Landing() {
  const { isAuthenticated } = useAuth();
  
  // Track page views and ad campaigns for Google Ads optimization
  usePageViewTracking();
  trackAdCampaign();
  
  // A/B test different hero button texts
  const heroButtonText = useABTest('hero_button', ['Get Started Free', 'Start Creating Now', 'Try Free Today']);
  
  const handleGetStarted = () => {
    trackConversionWithAttribution({
      action: 'sign_up',
      value: 25,
      content_type: 'hero_cta'
    });
    
    if (isAuthenticated) {
      window.location.href = "/dashboard";
    } else {
      window.location.href = "/api/login";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10"></div>
        <div className="relative container mx-auto px-6 py-24">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-3 mb-8">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                <i className="fas fa-graduation-cap text-primary-foreground text-2xl"></i>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-foreground">EduGen AI</h1>
                <p className="text-lg text-muted-foreground">AI-Driven Teaching Platform</p>
              </div>
            </div>
            
            <h2 className="text-5xl font-bold text-foreground mb-6">
              Create Curriculum-Aligned Resources in Seconds
            </h2>
            
            <p className="text-xl text-muted-foreground mb-4 leading-relaxed">
              Transform your teaching with AI-powered resource generation. Create presentations, worksheets, 
              quizzes, and assessments aligned with UK exam board specifications instantly.
            </p>

            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-8 inline-block">
              <p className="text-lg font-semibold text-primary mb-1">
                <i className="fas fa-gift mr-2"></i>
                3 Months Free Trial - Then Just £5/month
              </p>
              <p className="text-sm text-muted-foreground">
                Full access to all features. No credit card required for trial.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="text-lg px-8 py-6"
                onClick={handleGetStarted}
                data-testid="button-login"
              >
                <i className="fas fa-rocket mr-2"></i>
                {heroButtonText}
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="text-lg px-8 py-6"
                onClick={() => trackConversionWithAttribution({ 
                  action: 'page_view', 
                  content_type: 'demo_request' 
                })}
              >
                <i className="fas fa-play mr-2"></i>
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Social Proof - Stats Section */}
      <div className="container mx-auto px-6 py-16">
        <SocialProof variant="stats" />
      </div>

      {/* Lead Capture Section */}
      <div className="bg-muted/30 py-16">
        <div className="container mx-auto px-6">
          <LeadCapture 
            variant="compact"
            title="Get Your Free Teaching Kit"
            description="Download sample lesson plans and see EduGen AI in action"
          />
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Everything You Need to Create Amazing Lessons
          </h3>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our AI understands UK curriculum standards and exam board specifications to create 
            perfectly aligned educational resources.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-presentation text-primary text-xl"></i>
              </div>
              <CardTitle>PowerPoint Presentations</CardTitle>
              <CardDescription>
                Structured lessons with Do Now activities, guided practice, and exit tickets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-center">
                  <i className="fas fa-check text-primary mr-2"></i>
                  Curriculum-aligned content
                </li>
                <li className="flex items-center">
                  <i className="fas fa-check text-primary mr-2"></i>
                  Prior knowledge reviews
                </li>
                <li className="flex items-center">
                  <i className="fas fa-check text-primary mr-2"></i>
                  Interactive activities
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-file-alt text-secondary text-xl"></i>
              </div>
              <CardTitle>Worksheets & Resources</CardTitle>
              <CardDescription>
                Practice materials with progressive difficulty and clear learning objectives
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-center">
                  <i className="fas fa-check text-secondary mr-2"></i>
                  Differentiated activities
                </li>
                <li className="flex items-center">
                  <i className="fas fa-check text-secondary mr-2"></i>
                  Answer keys included
                </li>
                <li className="flex items-center">
                  <i className="fas fa-check text-secondary mr-2"></i>
                  Real-world applications
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-question-circle text-accent text-xl"></i>
              </div>
              <CardTitle>Assessments & Quizzes</CardTitle>
              <CardDescription>
                Comprehensive assessment tools with marking schemes and grade boundaries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-center">
                  <i className="fas fa-check text-accent mr-2"></i>
                  Predicted exam questions
                </li>
                <li className="flex items-center">
                  <i className="fas fa-check text-accent mr-2"></i>
                  Multiple question types
                </li>
                <li className="flex items-center">
                  <i className="fas fa-check text-accent mr-2"></i>
                  Instant feedback
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="container mx-auto px-6 py-24">
        <SocialProof variant="testimonials" />
      </div>

      {/* Urgency Section */}
      <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 py-24">
        <div className="container mx-auto px-6">
          <UrgencySection 
            showCountdown={true}
            showScarcity={true}
            showRiskReversal={true}
          />
        </div>
      </div>

      {/* Final Lead Capture Section */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 py-24">
        <div className="container mx-auto px-6">
          <LeadCapture 
            title="Ready to Transform Your Teaching?"
            description="Join thousands of teachers saving 10+ hours weekly with AI-powered lesson planning"
            buttonText="Start Your Free Trial"
          />
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-card border-t border-border">
        <div className="container mx-auto px-6 py-16 text-center">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Ready to Transform Your Teaching?
          </h3>
          <p className="text-lg text-muted-foreground mb-4 max-w-2xl mx-auto">
            Join thousands of teachers who are saving time and creating better resources with EduGen AI.
          </p>
          <p className="text-2xl font-semibold text-primary mb-8">
            Start with 3 Months Free, Then Just £5/month
          </p>
          <Button 
            size="lg" 
            className="text-lg px-8 py-6"
            onClick={handleGetStarted}
            data-testid="button-cta-login"
          >
            Start Creating Now
          </Button>
        </div>
      </div>

      {/* Live Activity Indicator */}
      <LiveActivity />
    </div>
  );
}
