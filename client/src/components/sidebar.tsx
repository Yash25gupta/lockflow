import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  Gauge, 
  Plus, 
  List, 
  Warehouse, 
  Palette, 
  BarChart3,
  Settings
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: Gauge },
  { name: "New Order", href: "/new-order", icon: Plus },
  { name: "All Orders", href: "/orders", icon: List },
  { name: "Casting Inventory", href: "/casting-inventory", icon: Warehouse },
  { name: "Design Catalog", href: "/design-catalog", icon: Palette },
  { name: "Reports", href: "/reports", icon: BarChart3 },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-surface shadow-lg border-r border-gray-200 flex-shrink-0">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-secondary flex items-center">
          <Settings className="mr-2 text-primary" size={24} />
          MorticeFlow
        </h1>
        <p className="text-sm text-gray-600 mt-1">Manufacturing Management</p>
      </div>
      
      <nav className="mt-6">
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
  );
}
