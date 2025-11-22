import { DashboardLayout } from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold text-primary animate-fade-in">
            Settings
            <span className="decorative-underline ml-2 text-rose/60">Preferences</span>
          </h1>
          <p className="text-muted-foreground mt-1">Manage your system preferences</p>
        </div>

        <Card className="border border-border bg-card rounded-xl shadow-matte-md">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Warehouse Configuration
              <span className="decorative-underline-dotted ml-2 text-rose/50 text-sm font-normal">Setup</span>
            </h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="warehouse-name">Warehouse Name</Label>
                <Input id="warehouse-name" placeholder="Main Warehouse" className="mt-1.5 bg-background border-border" />
              </div>
              <div>
                <Label htmlFor="warehouse-location">Location</Label>
                <Input id="warehouse-location" placeholder="123 Storage St, City, State" className="mt-1.5 bg-background border-border" />
              </div>
              <Button className="bg-primary hover:bg-primary-dark text-primary-foreground px-4 py-2 rounded-lg shadow-matte-md transition-all hover:scale-[1.02]">
                Save Changes
              </Button>
            </div>
          </div>
        </Card>

        <Card className="border border-border bg-card rounded-xl shadow-matte-md">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Profile Settings
              <span className="decorative-underline-dashed ml-2 text-rose/50 text-sm font-normal">Personal</span>
            </h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="user-name">Name</Label>
                <Input id="user-name" placeholder="John Doe" className="mt-1.5 bg-background border-border" />
              </div>
              <div>
                <Label htmlFor="user-email">Email</Label>
                <Input id="user-email" type="email" placeholder="john@example.com" className="mt-1.5 bg-background border-border" />
              </div>
              <Button className="bg-primary hover:bg-primary-dark text-primary-foreground px-4 py-2 rounded-lg shadow-matte-md transition-all hover:scale-[1.02]">
                Update Profile
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
