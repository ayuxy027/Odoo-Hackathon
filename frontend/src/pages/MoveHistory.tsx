import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, History } from "lucide-react";
import { moveHistory } from "@/lib/data";
import { useState } from "react";

export default function MoveHistory() {
  const [selectedType, setSelectedType] = useState<string>("all");

  const filteredHistory = selectedType === "all" 
    ? moveHistory 
    : moveHistory.filter(entry => entry.type === selectedType);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Receipt":
        return "📥";
      case "Delivery":
        return "📤";
      case "Internal Transfer":
        return "↔️";
      case "Stock Adjustment":
        return "🔧";
      default:
        return "📋";
    }
  };

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
              Move History
            </h1>
            <p className="text-gray-600 mt-2">Complete audit trail of all inventory movements</p>
          </div>
        </div>

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex gap-4 mb-6 flex-wrap">
              <div className="flex-1 min-w-[200px] relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search by product, reference, or user..."
                  className="pl-10 bg-white border-gray-200"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">All Types</option>
                  <option value="Receipt">Receipts</option>
                  <option value="Delivery">Deliveries</option>
                  <option value="Internal Transfer">Internal Transfers</option>
                  <option value="Stock Adjustment">Stock Adjustments</option>
                </select>
                <Button variant="outline" className="gap-2 border-gray-200 hover:bg-gray-50 text-gray-700">
                  <Filter className="w-4 h-4" />
                  More Filters
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Reference</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Product</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Quantity</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Source</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Destination</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Timestamp</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">User</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getTypeIcon(entry.type)}</span>
                          <span className="font-medium text-gray-900">{entry.type}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center border border-indigo-200">
                            <History className="w-5 h-5 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-900">{entry.ref}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-900 font-medium">{entry.product}</td>
                      <td className={`py-4 px-4 text-right font-medium ${
                        entry.quantity > 0 ? "text-green-600" : entry.quantity < 0 ? "text-red-600" : "text-gray-600"
                      }`}>
                        {entry.quantity > 0 ? "+" : ""}{entry.quantity}
                      </td>
                      <td className="py-4 px-4 text-gray-600">{entry.source}</td>
                      <td className="py-4 px-4 text-gray-600">{entry.destination}</td>
                      <td className="py-4 px-4 text-gray-600 text-sm">{entry.timestamp}</td>
                      <td className="py-4 px-4 text-gray-600">{entry.user}</td>
                      <td className="py-4 px-4 text-center">
                        <StatusBadge status={entry.status} />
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

