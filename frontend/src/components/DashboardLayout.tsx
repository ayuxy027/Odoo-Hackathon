import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex-1 flex flex-col w-full">
          <header className="h-16 border-b border-border bg-card shadow-matte sticky top-0 z-50">
            <div className="h-full px-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-accent hover:text-accent-foreground" />
                <div className="h-8 w-px bg-border" />
                <h2 className="text-lg font-semibold text-foreground">
                  Inventory Management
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

          <main className="flex-1 p-6 bg-background overflow-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
