import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, Wrench } from "lucide-react";
import { stockAdjustments } from "@/lib/data";
import { useState } from "react";

export default function StockAdjustments() {
  const [showForm, setShowForm] = useState(false);

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
              Stock Adjustments
            </h1>
            <p className="text-gray-600 mt-2">Adjust inventory quantities and correct discrepancies</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Adjustment
          </Button>
        </div>

        {showForm && (
          <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Adjustment</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Product</label>
                <Input placeholder="Select product" className="bg-white border-gray-200" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <Input placeholder="Select location" className="bg-white border-gray-200" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Quantity</label>
                <Input type="number" placeholder="0" className="bg-white border-gray-200" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Actual Quantity</label>
                <Input type="number" placeholder="0" className="bg-white border-gray-200" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
                <Input placeholder="Enter reason for adjustment" className="bg-white border-gray-200" />
              </div>
              <div className="md:col-span-2 flex gap-2">
                <Button 
                  onClick={() => setShowForm(false)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white flex-1"
                >
                  Create Adjustment
                </Button>
                <Button 
                  onClick={() => setShowForm(false)}
                  variant="outline"
                  className="flex-1 border-gray-200 text-gray-700"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search adjustments by reference, product, or SKU..."
                  className="pl-10 bg-white border-gray-200"
                />
              </div>
              <Button variant="outline" className="gap-2 border-gray-200 hover:bg-gray-50 text-gray-700">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Reference</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Location</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Old Qty</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">New Qty</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Difference</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Reason</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stockAdjustments.map((adjustment) => (
                    <tr
                      key={adjustment.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center border border-indigo-200">
                            <Wrench className="w-5 h-5 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-900">{adjustment.ref}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div>
                          <div className="font-medium text-gray-900">{adjustment.product}</div>
                          <div className="text-sm text-gray-500">{adjustment.sku}</div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{adjustment.location}</td>
                      <td className="py-4 px-4 text-right text-gray-600">{adjustment.oldQty}</td>
                      <td className="py-4 px-4 text-right text-gray-900 font-medium">{adjustment.newQty}</td>
                      <td className={`py-4 px-4 text-right font-medium ${
                        adjustment.difference > 0 ? "text-green-600" : adjustment.difference < 0 ? "text-red-600" : "text-gray-600"
                      }`}>
                        {adjustment.difference > 0 ? "+" : ""}{adjustment.difference}
                      </td>
                      <td className="py-4 px-4 text-gray-600 text-sm">{adjustment.reason}</td>
                      <td className="py-4 px-4 text-center">
                        <StatusBadge status={adjustment.status} />
                      </td>
                      <td className="py-4 px-4 text-gray-600">{adjustment.date}</td>
                      <td className="py-4 px-4 text-right">
                        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">View</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </PageLayout>
  );
}

