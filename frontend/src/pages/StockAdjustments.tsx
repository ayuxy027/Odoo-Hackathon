import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, Wrench, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAdjustments, createAdjustment, updateAdjustment, deleteAdjustment, validateAdjustment } from "@/api/adjustments";
import { fetchProducts } from "@/api/products";
import AdjustmentModal from "@/components/AdjustmentModal";

export default function StockAdjustments() {
  const queryClient = useQueryClient();

  const { data: adjustments, isLoading: adjustmentsLoading, error: adjustmentsError } = useQuery({
    queryKey: ['adjustments'],
    queryFn: fetchAdjustments,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdjustment, setEditingAdjustment] = useState(null);

  const createMutation = useMutation({
    mutationFn: createAdjustment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adjustments'] });
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ data, id }) => updateAdjustment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adjustments'] });
      setIsModalOpen(false);
      setEditingAdjustment(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdjustment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adjustments'] });
    },
  });

  const validateMutation = useMutation({
    mutationFn: validateAdjustment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adjustments'] });
    },
  });

  const handleSubmit = async (data, id) => {
    if (id) {
      await updateMutation.mutateAsync({ data, id });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (adjustment) => {
    setEditingAdjustment(adjustment);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this adjustment?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleValidate = (id) => {
    if (window.confirm("Are you sure you want to validate this adjustment? This will update stock levels.")) {
      validateMutation.mutate(id);
    }
  };

  if (adjustmentsLoading || productsLoading) return <div className="flex justify-center items-center h-screen">Loading adjustments...</div>;
  if (adjustmentsError) return <div className="flex justify-center items-center h-screen">Error loading adjustments: {adjustmentsError.message}</div>;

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
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]"
            onClick={() => {
              setEditingAdjustment(null);
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-5 h-5 mr-2" />
            New Adjustment
          </Button>
        </div>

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
                  {adjustments?.map((adjustment) => (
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
                      <td className="py-4 px-4 text-right space-x-2">
                        {adjustment.status === 'draft' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-600 hover:bg-green-50"
                            onClick={() => handleValidate(adjustment.id)}
                          >
                            Validate
                          </Button>
                        )}
                        {adjustment.status === 'draft' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-800"
                              onClick={() => handleEdit(adjustment)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800"
                              onClick={() => handleDelete(adjustment.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        <AdjustmentModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingAdjustment(null);
          }}
          onSubmit={handleSubmit}
          adjustment={editingAdjustment}
          products={products}
        />
      </div>
    </PageLayout>
  );
}

