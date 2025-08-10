import { Button } from "@/components/ui/button";
import { Menu, Settings } from "lucide-react";

interface MobileHeaderProps {
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
}

export default function MobileHeader({ isMobileMenuOpen, setIsMobileMenuOpen }: MobileHeaderProps) {
  return (
    <div className="lg:hidden bg-surface border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="mr-3"
        >
          <Menu size={20} />
        </Button>
        <div className="flex items-center">
          <Settings className="mr-2 text-primary" size={20} />
          <span className="font-bold text-secondary">MorticeFlow</span>
        </div>
      </div>
    </div>
  );
}