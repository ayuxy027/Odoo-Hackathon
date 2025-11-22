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
          <h1 className="text-3xl font-bold text-foreground animate-fade-in">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your system preferences</p>
        </div>

        <Card className="border border-slate-200 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Warehouse Configuration</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="warehouse-name">Warehouse Name</Label>
                <Input id="warehouse-name" placeholder="Main Warehouse" className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="warehouse-location">Location</Label>
                <Input id="warehouse-location" placeholder="123 Storage St, City, State" className="mt-1.5" />
              </div>
              <Button className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg shadow-md shadow-sky-500/40 transition-colors">
                Save Changes
              </Button>
            </div>
          </div>
        </Card>

        <Card className="border border-slate-200 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Profile Settings</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="user-name">Name</Label>
                <Input id="user-name" placeholder="John Doe" className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="user-email">Email</Label>
                <Input id="user-email" type="email" placeholder="john@example.com" className="mt-1.5" />
              </div>
              <Button className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg shadow-md shadow-sky-500/40 transition-colors">
                Update Profile
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
