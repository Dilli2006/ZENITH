import { Bell, Search, Settings } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

interface NavbarProps {
  title: string;
  type: "company" | "vendor";
}

export function Navbar({ title, type }: NavbarProps) {
  return (
    <div className="h-16 bg-card border-b border-border flex items-center justify-between px-8 sticky top-0 z-10">
      <h1 className="text-foreground">{title}</h1>
      
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input
            placeholder="Search..."
            className="pl-10 h-9"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-accent rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-secondary" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
        </button>

        {/* Settings */}
        <button className="p-2 hover:bg-accent rounded-lg transition-colors">
          <Settings className="w-5 h-5 text-secondary" />
        </button>
      </div>
    </div>
  );
}
