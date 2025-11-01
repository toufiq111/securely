import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import About from "@/pages/About";
import HowItWorksPage from "@/pages/HowItWorksPage";
import Contact from "@/pages/Contact";
import Terms from "@/pages/Terms";
import Privacy from "@/pages/Privacy";
import Auth from "@/pages/Auth";
import AdminLogin from "@/pages/AdminLogin";
import BuyerDashboard from "@/pages/BuyerDashboard";
import SellerDashboard from "@/pages/SellerDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import SellerVerification from "@/pages/SellerVerification";
import UpdateProfile from "@/pages/UpdateProfile";
import StartSecurePayment from "@/pages/StartSecurePayment";
import AcceptInvite from "@/pages/AcceptInvite";
import Industries from "@/pages/Industries";
import Marketplace from "@/pages/Marketplace";
import WhySecurely from "@/pages/WhySecurely";
import SupplierDirectory from "@/pages/SupplierDirectory";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/suppliers" component={SupplierDirectory} />
      <Route path="/why-securely" component={WhySecurely} />
      <Route path="/about" component={About} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/industries" component={Industries} />
      <Route path="/contact" component={Contact} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/login" component={Auth} />
      <Route path="/signup" component={Auth} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/buyer/dashboard" component={BuyerDashboard} />
      <Route path="/buyer/profile" component={UpdateProfile} />
      <Route path="/buyer/secure-payment" component={StartSecurePayment} />
      <Route path="/invite/:code" component={AcceptInvite} />
      <Route path="/seller/dashboard" component={SellerDashboard} />
      <Route path="/seller/profile" component={UpdateProfile} />
      <Route path="/seller/verification" component={SellerVerification} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <LanguageProvider>
            <Toaster />
            <Router />
          </LanguageProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
