import { DashboardLayout } from "@/components/DashboardLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, Package } from "lucide-react";

const products = [
  { id: 1, name: "Steel Rods 6mm", sku: "STL-6MM-001", category: "Raw Materials", stock: 150, unit: "pcs", status: "ready" as const },
  { id: 2, name: "Cement Bags 50kg", sku: "CMT-50KG-001", category: "Building Materials", stock: 8, unit: "bags", status: "low" as const },
  { id: 3, name: "Paint White 5L", sku: "PNT-WHT-5L", category: "Finishing", stock: 3, unit: "cans", status: "low" as const },
  { id: 4, name: "Wooden Planks 2x4", sku: "WOD-2X4-001", category: "Raw Materials", stock: 0, unit: "pcs", status: "out" as const },
  { id: 5, name: "Nails 3 inch", sku: "NLS-3IN-001", category: "Hardware", stock: 5000, unit: "pcs", status: "ready" as const },
];

export default function Products() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary animate-fade-in">
              Products
              <span className="decorative-underline ml-2 text-rose/60">Inventory</span>
            </h1>
            <p className="text-muted-foreground mt-1">Manage your inventory items</p>
          </div>
          <Button className="bg-primary hover:bg-primary-dark text-primary-foreground px-4 py-2 rounded-lg shadow-matte-md transition-all hover:scale-[1.02]">
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </div>

        <Card className="border border-border bg-card rounded-xl shadow-matte-md">
          <div className="p-6">
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search products by name or SKU..."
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
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">SKU</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Category</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Stock</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-border hover:bg-muted/50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shadow-matte">
                            <Package className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-medium text-foreground">{product.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-muted-foreground">{product.sku}</td>
                      <td className="py-4 px-4 text-muted-foreground">{product.category}</td>
                      <td className="py-4 px-4 text-right">
                        <span className="font-medium text-foreground">{product.stock} {product.unit}</span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <StatusBadge status={product.status} />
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
