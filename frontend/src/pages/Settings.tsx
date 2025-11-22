import { PageLayout } from "@/components/PageLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Settings() {
  return (
    <PageLayout>
      <div className="space-y-8 max-w-4xl">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
            Settings
          </h1>
          <p className="text-gray-600 mt-2">Manage your system preferences</p>
        </div>

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Warehouse Configuration
            </h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="warehouse-name" className="text-gray-700">Warehouse Name</Label>
                <Input id="warehouse-name" placeholder="Main Warehouse" className="mt-1.5 bg-white border-gray-200" />
              </div>
              <div>
                <Label htmlFor="warehouse-location" className="text-gray-700">Location</Label>
                <Input id="warehouse-location" placeholder="123 Storage St, City, State" className="mt-1.5 bg-white border-gray-200" />
              </div>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]">
                Save Changes
              </Button>
            </div>
          </div>
        </Card>

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Profile Settings
            </h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="user-name" className="text-gray-700">Name</Label>
                <Input id="user-name" placeholder="John Doe" className="mt-1.5 bg-white border-gray-200" />
              </div>
              <div>
                <Label htmlFor="user-email" className="text-gray-700">Email</Label>
                <Input id="user-email" type="email" placeholder="john@example.com" className="mt-1.5 bg-white border-gray-200" />
              </div>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]">
                Update Profile
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </PageLayout>
  );
}
