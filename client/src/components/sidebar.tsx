import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Gauge, 
  Plus, 
  List, 
  Warehouse, 
  Palette, 
  Users,
  BarChart3,
  Settings,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/", icon: Gauge },
  { name: "New Order", href: "/new-order", icon: Plus },
  { name: "All Orders", href: "/orders", icon: List },
  { name: "Casting Inventory", href: "/casting-inventory", icon: Warehouse },
  { name: "Design Catalog", href: "/design-catalog", icon: Palette },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Reports", href: "/reports", icon: BarChart3 },
];

interface SidebarProps {
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
}

export default function Sidebar({ isMobileMenuOpen, setIsMobileMenuOpen }: SidebarProps) {
  const [location] = useLocation();

  const handleLinkClick = () => {
    // Close mobile menu when a link is clicked
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex flex-col flex-grow bg-surface shadow-lg border-r border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-xl font-bold text-secondary flex items-center">
              <Settings className="mr-2 text-primary" size={24} />
              MorticeFlow
            </h1>
            <p className="text-sm text-gray-600 mt-1">Manufacturing Management</p>
          </div>
          
          <nav className="mt-6 flex-1">
            <ul className="space-y-2 px-4">
              {navigation.map((item) => {
                const isActive = location === item.href;
                const Icon = item.icon;
                
                return (
                  <li key={item.name}>
                    <Link href={item.href}>
                      <a className={cn(
                        "flex items-center px-4 py-3 rounded-lg font-medium transition-colors",
                        isActive
                          ? "text-primary bg-blue-50 dark:bg-blue-900/20"
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                      )}>
                        <Icon className="mr-3" size={20} />
                        {item.name}
                      </a>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          
          {/* Mobile Sidebar */}
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-surface shadow-lg">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            
            <div className="p-6 border-b border-gray-200">
              <h1 className="text-xl font-bold text-secondary flex items-center">
                <Settings className="mr-2 text-primary" size={24} />
                MorticeFlow
              </h1>
              <p className="text-sm text-gray-600 mt-1">Manufacturing Management</p>
            </div>
            
            <nav className="mt-6 flex-1">
              <ul className="space-y-2 px-4">
                {navigation.map((item) => {
                  const isActive = location === item.href;
                  const Icon = item.icon;
                  
                  return (
                    <li key={item.name}>
                      <Link href={item.href}>
                        <a 
                          onClick={handleLinkClick}
                          className={cn(
                            "flex items-center px-4 py-3 rounded-lg font-medium transition-colors",
                            isActive
                              ? "text-primary bg-blue-50 dark:bg-blue-900/20"
                              : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                          )}
                        >
                          <Icon className="mr-3" size={20} />
                          {item.name}
                        </a>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
