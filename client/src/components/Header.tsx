import { useLocation } from "wouter";
import FeedbackForm from "./FeedbackForm";

interface HeaderProps {
  title?: string;
  description?: string;
}

export default function Header({ title = "Dashboard", description = "Create and manage your teaching resources" }: HeaderProps) {
  const [, navigate] = useLocation();

  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="text-title">{title}</h2>
          <p className="text-muted-foreground" data-testid="text-description">{description}</p>
        </div>
        <div className="flex items-center space-x-4">
          <FeedbackForm variant="icon" />
          <button className="relative text-muted-foreground hover:text-foreground" data-testid="button-notifications">
            <i className="fas fa-bell text-lg"></i>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full"></span>
          </button>
          <button 
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors"
            onClick={() => navigate("/generator")}
            data-testid="button-quick-generate"
          >
            <i className="fas fa-plus mr-2"></i>
            Quick Generate
          </button>
        </div>
      </div>
    </header>
  );
}