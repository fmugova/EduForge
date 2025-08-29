import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface LeadCaptureProps {
  title?: string;
  description?: string;
  magnetTitle?: string;
  magnetDescription?: string;
  buttonText?: string;
  variant?: "default" | "compact" | "sidebar";
}

export function LeadCapture({
  title = "Get Free Sample Resources",
  description = "Download our complete lesson plan template and worksheet examples",
  magnetTitle = "Free Teaching Resource Kit",
  magnetDescription = "Complete lesson plan template, differentiated worksheet examples, and assessment rubrics",
  buttonText = "Download Free Kit",
  variant = "default"
}: LeadCaptureProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Track lead capture event for Google Ads
      if (typeof gtag !== 'undefined') {
        gtag('event', 'generate_lead', {
          currency: 'GBP',
          value: 25.0, // Estimated lead value
          lead_source: 'lead_magnet',
          content_type: 'sample_resources'
        });
      }

      // Simulate API call for lead capture
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Success!",
        description: "Check your email for the free resource kit download link.",
      });

      // Reset form
      setEmail("");
      setName("");
      setSubject("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send download link. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (variant === "compact") {
    return (
      <div className="bg-primary/5 p-6 rounded-lg border" data-testid="lead-capture-compact">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-lg">{magnetTitle}</h3>
            <p className="text-sm text-muted-foreground">{magnetDescription}</p>
          </div>
          <Badge variant="secondary">FREE</Badge>
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1"
            data-testid="input-email-compact"
          />
          <Button type="submit" disabled={isSubmitting} data-testid="button-submit-compact">
            {isSubmitting ? "Sending..." : "Get Free Kit"}
          </Button>
        </form>
      </div>
    );
  }

  if (variant === "sidebar") {
    return (
      <Card className="w-full max-w-sm" data-testid="lead-capture-sidebar">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-gift text-primary text-2xl"></i>
          </div>
          <CardTitle className="text-xl">{magnetTitle}</CardTitle>
          <CardDescription>{magnetDescription}</CardDescription>
          <Badge className="mx-auto">FREE DOWNLOAD</Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-testid="input-name-sidebar"
            />
            <Input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="input-email-sidebar"
            />
            <Input
              type="text"
              placeholder="Subject you teach"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              data-testid="input-subject-sidebar"
            />
            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting}
              data-testid="button-submit-sidebar"
            >
              {isSubmitting ? "Sending..." : buttonText}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto" data-testid="lead-capture-default">
      <CardHeader className="text-center">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <i className="fas fa-download text-primary text-2xl"></i>
          </div>
          <Badge variant="secondary" className="text-sm">LIMITED TIME</Badge>
        </div>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription className="text-lg">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-muted/50 p-6 rounded-lg mb-6">
          <h4 className="font-semibold mb-3 flex items-center">
            <i className="fas fa-check-circle text-green-500 mr-2"></i>
            What's Included:
          </h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center">
              <i className="fas fa-file-alt text-primary mr-2"></i>
              Complete lesson plan template with pedagogical guidance
            </li>
            <li className="flex items-center">
              <i className="fas fa-layer-group text-primary mr-2"></i>
              Differentiated worksheet examples (Foundation, Core, Extension)
            </li>
            <li className="flex items-center">
              <i className="fas fa-clipboard-check text-primary mr-2"></i>
              Assessment rubrics and marking schemes
            </li>
            <li className="flex items-center">
              <i className="fas fa-lightbulb text-primary mr-2"></i>
              Quick-start guide for new teachers
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-testid="input-name-default"
            />
            <Input
              type="text"
              placeholder="Subject you teach"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              data-testid="input-subject-default"
            />
          </div>
          <Input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            data-testid="input-email-default"
          />
          <Button 
            type="submit" 
            className="w-full text-lg py-6" 
            disabled={isSubmitting}
            data-testid="button-submit-default"
          >
            <i className="fas fa-download mr-2"></i>
            {isSubmitting ? "Sending Download Link..." : buttonText}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            No spam, unsubscribe anytime. We respect your privacy.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}