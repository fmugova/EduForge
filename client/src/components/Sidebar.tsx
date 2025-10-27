import { useLocation, Link } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Shield } from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: "fas fa-home" },
  { name: "AI Generator", href: "/generator", icon: "fas fa-magic" },
  { name: "Curriculum Planning", href: "/curriculum-planning", icon: "fas fa-sitemap" },
  { name: "Calendar", href: "/calendar", icon: "fas fa-calendar-alt" },
  { name: "Presentations", href: "/presentations", icon: "fas fa-presentation" },
  { name: "Worksheets", href: "/worksheets", icon: "fas fa-file-alt" },
  { name: "Quiz Builder", href: "/quizzes", icon: "fas fa-question-circle" },
  { name: "Exam Papers", href: "/exams", icon: "fas fa-exam" },
  { name: "Resource Library", href: "/resources", icon: "fas fa-folder-open" },
  { name: "Analytics", href: "/analytics", icon: "fas fa-chart-line" },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  
  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "?";
    const firstInitial = firstName?.[0] || "";
    const lastInitial = lastName?.[0] || "";
    return (firstInitial + lastInitial).toUpperCase() || "?";
  };
  
  const getUserName = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user?.email) {
      return user.email.split("@")[0];
    }
    return "User";
  };
  
  const getUserRole = (user: any) => {
    return user?.subject ? `${user.subject} Teacher` : "Teacher";
  };

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-graduation-cap text-primary-foreground text-lg"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">EduGen AI</h1>
            <p className="text-sm text-muted-foreground">Teaching Platform</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2" data-testid="navigation">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <i className={`${item.icon} w-5`}></i>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          {(user as any)?.profileImageUrl ? (
            <img 
              src={(user as any).profileImageUrl} 
              alt="Profile" 
              className="w-8 h-8 rounded-full"
            />
          ) : (
            <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
              <span className="text-accent-foreground text-sm font-medium">
                {getInitials((user as any)?.firstName, (user as any)?.lastName)}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate" data-testid="text-user-name">
              {getUserName(user)}
            </p>
            <p className="text-xs text-muted-foreground truncate" data-testid="text-user-role">
              {getUserRole(user)}
            </p>
          </div>
          <button 
            className="text-muted-foreground hover:text-foreground"
            onClick={() => window.location.href = "/api/logout"}
            data-testid="button-logout"
            title="Logout"
          >
            <i className="fas fa-sign-out-alt w-4 h-4"></i>
          </button>
        </div>
      </div>
    </aside>
  );
}
