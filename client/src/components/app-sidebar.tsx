import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Cpu, 
  Settings, 
  FolderOpen, 
  History, 
  Box,
  Command
} from "lucide-react";

export function AppSidebar() {
  const [location] = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: Cpu, label: "Workbench", href: "/project/new" },
    { icon: FolderOpen, label: "Projects", href: "/projects" },
    { icon: History, label: "History", href: "/history" },
    { icon: Box, label: "Components", href: "/components" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  return (
    <div className="w-64 h-screen border-r border-border bg-sidebar flex flex-col shrink-0">
      <div className="p-6 flex items-center gap-2 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
          <Command className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-display font-bold text-xl tracking-tight text-sidebar-foreground">AEDA</h1>
          <p className="text-[10px] text-muted-foreground font-mono tracking-widest uppercase">System v2.4.0</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== '/' && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <a className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm" 
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
              )}>
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary animate-in fade-in slide-in-from-left-1" />
                )}
                <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                {item.label}
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="bg-sidebar-accent rounded-md p-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500" />
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate text-foreground">Engineer User</p>
              <p className="text-xs text-muted-foreground truncate">Pro License</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
