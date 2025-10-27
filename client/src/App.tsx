import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Dashboard from "@/pages/Dashboard";
import Landing from "@/pages/Landing";
import Generator from "@/pages/Generator";
import ResourceLibrary from "@/pages/ResourceLibrary";
import SubjectLanding from "@/pages/SubjectLanding";
import Presentations from "@/pages/Presentations";
import Worksheets from "@/pages/Worksheets";
import Quizzes from "@/pages/Quizzes";
import Exams from "@/pages/Exams";
import Analytics from "@/pages/Analytics";
import CurriculumPlanning from "@/pages/CurriculumPlanning";
import Calendar from "@/pages/Calendar";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";
import ChatAssistant from "@/components/ChatAssistant";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/subject/:subject" component={SubjectLanding} />
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/generator" component={Generator} />
          <Route path="/resources" component={ResourceLibrary} />
          <Route path="/presentations" component={Presentations} />
          <Route path="/worksheets" component={Worksheets} />
          <Route path="/quizzes" component={Quizzes} />
          <Route path="/exams" component={Exams} />
          <Route path="/analytics" component={Analytics} />
          <Route path="/curriculum-planning" component={CurriculumPlanning} />
          <Route path="/calendar" component={Calendar} />
          <Route path="/admin" component={Admin} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <AppWithAuth />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function AppWithAuth() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <>
      {/* Show chat assistant only when authenticated */}
      {!isLoading && isAuthenticated && <ChatAssistant />}
    </>
  );
}

export default App;
