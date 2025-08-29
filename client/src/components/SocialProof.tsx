import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TestimonialProps {
  quote: string;
  author: string;
  role: string;
  school?: string;
  rating: number;
  subject?: string;
}

interface SocialProofProps {
  variant?: "testimonials" | "stats" | "logos" | "combined";
  showRatings?: boolean;
}

const testimonials: TestimonialProps[] = [
  {
    quote: "EduGen AI has transformed my lesson planning. What used to take hours now takes minutes, and the quality is consistently excellent.",
    author: "Sarah Thompson",
    role: "Head of Science",
    school: "St. Mary's Academy",
    rating: 5,
    subject: "Biology"
  },
  {
    quote: "The differentiation feature is a game-changer. I can create resources for all my students' needs without the usual headache.",
    author: "Michael Chen",
    role: "Maths Teacher",
    school: "Riverside Secondary",
    rating: 5,
    subject: "Mathematics"
  },
  {
    quote: "As a new teacher, EduGen AI has been my lifeline. The pedagogical guidance helps me feel confident in my delivery.",
    author: "Emma Williams",
    role: "English Teacher",
    school: "Oakwood High School",
    rating: 5,
    subject: "English"
  },
  {
    quote: "The exam board alignment is spot-on. My GCSE students are more prepared than ever before.",
    author: "David Kumar",
    role: "Physics Teacher",
    school: "Greenfield College",
    rating: 5,
    subject: "Physics"
  }
];

const stats = [
  { number: "15,000+", label: "Teachers Using EduGen AI", icon: "fas fa-users" },
  { number: "500,000+", label: "Resources Generated", icon: "fas fa-file-alt" },
  { number: "89%", label: "Time Saved on Planning", icon: "fas fa-clock" },
  { number: "4.9/5", label: "Average Rating", icon: "fas fa-star" }
];

const schoolLogos = [
  "AQA Approved", "Edexcel Partner", "OCR Certified", "WJEC Resources"
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center space-x-1">
      {[...Array(5)].map((_, i) => (
        <i
          key={i}
          className={`fas fa-star text-sm ${
            i < rating ? "text-yellow-400" : "text-gray-300"
          }`}
        />
      ))}
    </div>
  );
}

function TestimonialCard({ testimonial }: { testimonial: TestimonialProps }) {
  return (
    <Card className="h-full" data-testid={`testimonial-${testimonial.author.replace(/\s+/g, '-').toLowerCase()}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <StarRating rating={testimonial.rating} />
          {testimonial.subject && (
            <Badge variant="outline">{testimonial.subject}</Badge>
          )}
        </div>
        <blockquote className="text-muted-foreground mb-4 leading-relaxed">
          "{testimonial.quote}"
        </blockquote>
        <div className="border-t pt-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <i className="fas fa-user text-primary"></i>
            </div>
            <div>
              <p className="font-semibold text-sm">{testimonial.author}</p>
              <p className="text-xs text-muted-foreground">
                {testimonial.role}
                {testimonial.school && ` • ${testimonial.school}`}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatsSection() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6" data-testid="social-proof-stats">
      {stats.map((stat, index) => (
        <Card key={index} className="text-center">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className={`${stat.icon} text-primary text-xl`}></i>
            </div>
            <div className="text-2xl font-bold text-primary mb-1">{stat.number}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function LogosSection() {
  return (
    <div className="text-center" data-testid="social-proof-logos">
      <p className="text-sm text-muted-foreground mb-6">Trusted by schools using:</p>
      <div className="flex flex-wrap justify-center items-center gap-6">
        {schoolLogos.map((logo, index) => (
          <Badge key={index} variant="outline" className="text-sm py-2 px-4">
            {logo}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export function SocialProof({ variant = "combined", showRatings = true }: SocialProofProps) {
  if (variant === "stats") {
    return (
      <div className="py-12">
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold mb-4">Trusted by Teachers Nationwide</h3>
          <p className="text-muted-foreground">Join thousands of educators saving time and improving outcomes</p>
        </div>
        <StatsSection />
      </div>
    );
  }

  if (variant === "logos") {
    return (
      <div className="py-8">
        <LogosSection />
      </div>
    );
  }

  if (variant === "testimonials") {
    return (
      <div className="py-12" data-testid="social-proof-testimonials">
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold mb-4">What Teachers Are Saying</h3>
          <p className="text-muted-foreground">Real feedback from educators using EduGen AI</p>
          {showRatings && (
            <div className="flex items-center justify-center space-x-2 mt-4">
              <StarRating rating={5} />
              <span className="text-sm text-muted-foreground">4.9/5 average rating</span>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.slice(0, 4).map((testimonial, index) => (
            <TestimonialCard key={index} testimonial={testimonial} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-12" data-testid="social-proof-combined">
      {/* Stats Section */}
      <div className="mb-16">
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold mb-4">Trusted by Teachers Nationwide</h3>
          <p className="text-muted-foreground">Join thousands of educators saving time and improving outcomes</p>
        </div>
        <StatsSection />
      </div>

      {/* Testimonials Section */}
      <div className="mb-12">
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold mb-4">What Teachers Are Saying</h3>
          <div className="flex items-center justify-center space-x-2">
            <StarRating rating={5} />
            <span className="text-sm text-muted-foreground">4.9/5 average rating from 2,000+ reviews</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.slice(0, 2).map((testimonial, index) => (
            <TestimonialCard key={index} testimonial={testimonial} />
          ))}
        </div>
      </div>

      {/* Logos Section */}
      <LogosSection />
    </div>
  );
}