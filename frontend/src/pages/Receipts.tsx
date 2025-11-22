import { DashboardLayout } from "@/components/DashboardLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, ClipboardList } from "lucide-react";

const receipts = [
  { id: 1, ref: "RCP-2024-001", supplier: "Steel Suppliers Inc.", date: "2024-01-15", items: 12, status: "done" as const },
  { id: 2, ref: "RCP-2024-002", supplier: "Building Materials Co.", date: "2024-01-14", items: 25, status: "waiting" as const },
  { id: 3, ref: "RCP-2024-003", supplier: "Hardware Wholesale", date: "2024-01-13", items: 8, status: "ready" as const },
  { id: 4, ref: "RCP-2024-004", supplier: "Paint Supplies Ltd.", date: "2024-01-12", items: 15, status: "draft" as const },
  { id: 5, ref: "RCP-2024-005", supplier: "Cement Depot", date: "2024-01-11", items: 30, status: "done" as const },
];

export default function Receipts() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary animate-fade-in">
              Receipts
              <span className="decorative-underline-dotted ml-2 text-rose/60">Incoming</span>
            </h1>
            <p className="text-muted-foreground mt-1">Track incoming stock from suppliers</p>
          </div>
          <Button className="bg-primary hover:bg-primary-dark text-primary-foreground px-4 py-2 rounded-lg shadow-matte-md transition-all hover:scale-[1.02]">
            <Plus className="w-4 h-4 mr-2" />
            New Receipt
          </Button>
        </div>

        <Card className="border border-border bg-card rounded-xl shadow-matte-md">
          <div className="p-6">
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search receipts by reference or supplier..."
                  className="pl-10 bg-background border-border"
                />
              </div>
              <Button variant="outline" className="gap-2 border-border hover:bg-accent hover:text-accent-foreground">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                    <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Reference</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Supplier</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Items</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {receipts.map((receipt) => (
                    <tr
                      key={receipt.id}
                      className="border-b border-border hover:bg-muted/50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shadow-matte">
                            <ClipboardList className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-medium text-foreground">{receipt.ref}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-muted-foreground">{receipt.supplier}</td>
                      <td className="py-4 px-4 text-muted-foreground">{receipt.date}</td>
                      <td className="py-4 px-4 text-center">
                        <span className="font-medium text-foreground">{receipt.items}</span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <StatusBadge status={receipt.status} />
                      </td>
                      <td className="py-4 px-4 text-right">
                        <Button variant="ghost" size="sm" className="hover:bg-accent hover:text-accent-foreground">View</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
