import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Sidebar from "@/components/sidebar";
import MobileHeader from "@/components/mobile-header";
import Dashboard from "@/pages/dashboard";
import NewOrder from "@/pages/new-order";
import AllOrders from "@/pages/all-orders";
import CastingInventory from "@/pages/casting-inventory";
import DesignCatalog from "@/pages/design-catalog";
import Customers from "@/pages/customers";
import Reports from "@/pages/reports";
import NotFound from "@/pages/not-found";
import { useState } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/new-order" component={NewOrder} />
      <Route path="/orders" component={AllOrders} />
      <Route path="/casting-inventory" component={CastingInventory} />
      <Route path="/design-catalog" component={DesignCatalog} />
      <Route path="/customers" component={Customers} />
      <Route path="/reports" component={Reports} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <div className="flex h-screen overflow-hidden bg-manufacturing-bg">
          <Sidebar 
            isMobileMenuOpen={isMobileMenuOpen} 
            setIsMobileMenuOpen={setIsMobileMenuOpen} 
          />
          
          <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
            <MobileHeader 
              isMobileMenuOpen={isMobileMenuOpen}
              setIsMobileMenuOpen={setIsMobileMenuOpen}
            />
            <Router />
          </div>
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
