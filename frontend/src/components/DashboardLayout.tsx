import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b border-border bg-card sticky top-0 z-10 shadow-matte">
            <div className="h-full px-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="-ml-2 hover:bg-accent hover:text-accent-foreground" />
                <div className="h-8 w-px bg-border" />
                <h2 className="text-lg font-semibold text-foreground">
                  Inventory Management
                  <span className="decorative-underline-dotted ml-2 text-rose/60">Dashboard</span>
                </h2>
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="relative hover:bg-rose-light hover:text-rose-foreground">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose rounded-full ring-2 ring-background" />
                </Button>
                <Button variant="ghost" size="icon" className="hover:bg-accent hover:text-accent-foreground">
                  <User className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
