import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import AdminOverview from "@/pages/admin/Overview";
import AdminBorrowers from "@/pages/admin/Borrowers";
import AdminInvestors from "@/pages/admin/Investors";
import AdminUsers from "@/pages/admin/Users";
import AdminPayments from "@/pages/admin/Payments";
import AdminAuditLogs from "@/pages/admin/AuditLogs";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import BorrowerCreate from "./pages/BorrowerCreate";
import BorrowerEdit from "./pages/BorrowerEdit";
import InvestorCreate from "./pages/InvestorCreate";
import InvestorSearch from "./pages/InvestorSearch";
import FAQ from "@/pages/FAQ";
import Messages from "@/pages/Messages";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/borrower/create" component={BorrowerCreate} />
      <Route path="/borrower/edit" component={BorrowerEdit} />
      <Route path="/investor/create" component={InvestorCreate} />
      <Route path="/investor/search" component={InvestorSearch} />
      <Route path="/faq" component={FAQ} />
      <Route path="/messages" component={Messages} />
      <Route path="/admin" component={AdminOverview} />
      <Route path="/admin/borrowers" component={AdminBorrowers} />
      <Route path="/admin/investors" component={AdminInvestors} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/payments" component={AdminPayments} />
      <Route path="/admin/logs" component={AdminAuditLogs} />
      <Route path="/404" component={NotFound} />
      <Route path="/" component={Home} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
