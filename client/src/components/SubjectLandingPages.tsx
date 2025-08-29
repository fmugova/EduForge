import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LeadCapture } from "@/components/LeadCapture";
import { SocialProof } from "@/components/SocialProof";
import { trackConversionWithAttribution } from "@/components/ConversionTracking";

interface SubjectLandingProps {
  subject: string;
  examBoards: string[];
  keyTopics: string[];
  yearGroups: string[];
  heroTitle: string;
  heroDescription: string;
  specialFeatures: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
}

// Science Landing Page Component
export function ScienceLanding() {
  const handleGetStarted = () => {
    trackConversionWithAttribution({
      action: 'sign_up',
      value: 30,
      content_type: 'science_landing'
    });
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background" data-testid="science-landing">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20">
        <div className="container mx-auto px-6 py-24">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6">Science Teachers</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Create <span className="text-primary">Science Resources</span> in Seconds
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              AI-powered lesson plans, worksheets, and practicals for Biology, Chemistry, and Physics.
              Aligned with AQA, Edexcel, and OCR exam boards.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button size="lg" className="text-lg px-8 py-6" onClick={handleGetStarted}>
                <i className="fas fa-microscope mr-2"></i>
                Create Science Resources
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <i className="fas fa-flask mr-2"></i>
                View Science Examples
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <span>✓ GCSE & A-Level Resources</span>
              <span>✓ Practical Investigations</span>
              <span>✓ Risk Assessments Included</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-Specific Features */}
      <div className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold mb-4">Built for Science Teachers</h3>
          <p className="text-muted-foreground">Features designed specifically for science education</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-atom text-blue-600 text-xl"></i>
              </div>
              <CardTitle>Practical Investigations</CardTitle>
              <CardDescription>Complete practical guides with risk assessments and equipment lists</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Required Practical guidelines</li>
                <li>• Safety risk assessments</li>
                <li>• Method and results tables</li>
                <li>• Analysis questions</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-dna text-green-600 text-xl"></i>
              </div>
              <CardTitle>Exam Board Alignment</CardTitle>
              <CardDescription>Resources mapped to specific specification points</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• AQA specification codes</li>
                <li>• Edexcel learning outcomes</li>
                <li>• OCR assessment objectives</li>
                <li>• WJEC curriculum links</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-calculator text-purple-600 text-xl"></i>
              </div>
              <CardTitle>Maths Integration</CardTitle>
              <CardDescription>Science-specific mathematical skills and calculations</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Graph plotting exercises</li>
                <li>• Formula rearrangement</li>
                <li>• Significant figures practice</li>
                <li>• Unit conversions</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Science-Specific Lead Capture */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 py-24">
        <div className="container mx-auto px-6">
          <LeadCapture 
            title="Get Free Science Teaching Resources"
            description="Download our complete science practical investigation template and risk assessment guides"
            magnetTitle="Free Science Resource Kit"
            magnetDescription="Practical investigation templates, risk assessment forms, and GCSE topic worksheets"
            buttonText="Download Science Kit"
          />
        </div>
      </div>

      {/* Social Proof */}
      <div className="container mx-auto px-6 py-24">
        <SocialProof variant="testimonials" />
      </div>
    </div>
  );
}

// Mathematics Landing Page Component
export function MathematicsLanding() {
  const handleGetStarted = () => {
    trackConversionWithAttribution({
      action: 'sign_up',
      value: 35,
      content_type: 'mathematics_landing'
    });
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background" data-testid="mathematics-landing">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
        <div className="container mx-auto px-6 py-24">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6">Mathematics Teachers</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Generate <span className="text-primary">Maths Resources</span> Instantly
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Create differentiated worksheets, problem-solving tasks, and assessments for GCSE and A-Level Mathematics.
              Perfect for AQA, Edexcel, and OCR specifications.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button size="lg" className="text-lg px-8 py-6" onClick={handleGetStarted}>
                <i className="fas fa-calculator mr-2"></i>
                Create Maths Resources
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <i className="fas fa-chart-line mr-2"></i>
                View Maths Examples
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <span>✓ Problem Solving Focus</span>
              <span>✓ Worked Solutions</span>
              <span>✓ Differentiated Levels</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-Specific Features */}
      <div className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold mb-4">Perfect for Maths Teachers</h3>
          <p className="text-muted-foreground">Advanced features for mathematics education</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-square-root-alt text-orange-600 text-xl"></i>
              </div>
              <CardTitle>Problem Solving</CardTitle>
              <CardDescription>Rich tasks that develop mathematical thinking and reasoning</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Multi-step problems</li>
                <li>• Real-world contexts</li>
                <li>• Reasoning challenges</li>
                <li>• Investigation tasks</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-chart-bar text-red-600 text-xl"></i>
              </div>
              <CardTitle>Visual Learning</CardTitle>
              <CardDescription>Graphs, diagrams, and visual representations included</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Function graphs</li>
                <li>• Geometric diagrams</li>
                <li>• Statistical charts</li>
                <li>• Visual proofs</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-graduation-cap text-yellow-600 text-xl"></i>
              </div>
              <CardTitle>Exam Preparation</CardTitle>
              <CardDescription>Practice papers and mark schemes for all exam boards</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Past paper style questions</li>
                <li>• Mark scheme guidance</li>
                <li>• Common error analysis</li>
                <li>• Grade boundaries</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mathematics-Specific Lead Capture */}
      <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 py-24">
        <div className="container mx-auto px-6">
          <LeadCapture 
            title="Get Free Mathematics Teaching Resources"
            description="Download our complete problem-solving worksheet templates and marking guides"
            magnetTitle="Free Mathematics Resource Kit"
            magnetDescription="Problem-solving worksheets, investigation tasks, and exam-style questions with solutions"
            buttonText="Download Maths Kit"
          />
        </div>
      </div>

      {/* Social Proof */}
      <div className="container mx-auto px-6 py-24">
        <SocialProof variant="testimonials" />
      </div>
    </div>
  );
}

// English Landing Page Component
export function EnglishLanding() {
  const handleGetStarted = () => {
    trackConversionWithAttribution({
      action: 'sign_up',
      value: 28,
      content_type: 'english_landing'
    });
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background" data-testid="english-landing">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
        <div className="container mx-auto px-6 py-24">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6">English Teachers</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Create <span className="text-primary">English Resources</span> with AI
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Generate engaging lesson plans, creative writing tasks, and literature analysis guides.
              Perfect for GCSE and A-Level English Language and Literature.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button size="lg" className="text-lg px-8 py-6" onClick={handleGetStarted}>
                <i className="fas fa-pen-fancy mr-2"></i>
                Create English Resources
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <i className="fas fa-book-open mr-2"></i>
                View English Examples
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <span>✓ Creative Writing Tasks</span>
              <span>✓ Literature Analysis</span>
              <span>✓ Language Techniques</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-Specific Features */}
      <div className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold mb-4">Designed for English Teachers</h3>
          <p className="text-muted-foreground">Tools that enhance language and literature teaching</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-feather-alt text-purple-600 text-xl"></i>
              </div>
              <CardTitle>Creative Writing</CardTitle>
              <CardDescription>Inspiring prompts and structured writing frameworks</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Genre-specific tasks</li>
                <li>• Character development</li>
                <li>• Plot structure guides</li>
                <li>• Peer assessment rubrics</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-book text-pink-600 text-xl"></i>
              </div>
              <CardTitle>Literature Analysis</CardTitle>
              <CardDescription>Deep dive into texts with guided analysis frameworks</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Theme exploration</li>
                <li>• Character analysis</li>
                <li>• Context connections</li>
                <li>• Quote banks</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-language text-indigo-600 text-xl"></i>
              </div>
              <CardTitle>Language Skills</CardTitle>
              <CardDescription>Grammar, vocabulary, and language technique resources</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2">
                <li>• Grammar exercises</li>
                <li>• Vocabulary building</li>
                <li>• Language techniques</li>
                <li>• Speaking & listening</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* English-Specific Lead Capture */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 py-24">
        <div className="container mx-auto px-6">
          <LeadCapture 
            title="Get Free English Teaching Resources"
            description="Download our complete creative writing framework and literature analysis guides"
            magnetTitle="Free English Resource Kit"
            magnetDescription="Creative writing templates, literature analysis frameworks, and assessment rubrics"
            buttonText="Download English Kit"
          />
        </div>
      </div>

      {/* Social Proof */}
      <div className="container mx-auto px-6 py-24">
        <SocialProof variant="testimonials" />
      </div>
    </div>
  );
}