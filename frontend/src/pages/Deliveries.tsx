import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, Truck, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchDeliveries, createDelivery, updateDelivery, deleteDelivery, validateDelivery } from "@/api/deliveries";
import { fetchProducts } from "@/api/products";
import DeliveryModal from "@/components/DeliveryModal";

export default function Deliveries() {
  const queryClient = useQueryClient();

  const { data: deliveries, isLoading: deliveriesLoading, error: deliveriesError } = useQuery({
    queryKey: ['deliveries'],
    queryFn: fetchDeliveries,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState(null);

  const createMutation = useMutation({
    mutationFn: createDelivery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ data, id }) => updateDelivery(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
      setIsModalOpen(false);
      setEditingDelivery(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDelivery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
    },
  });

  const validateMutation = useMutation({
    mutationFn: validateDelivery,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
    },
  });

  const handleSubmit = async (data, id) => {
    if (id) {
      await updateMutation.mutateAsync({ data, id });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (delivery) => {
    setEditingDelivery(delivery);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this delivery?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleValidate = (id) => {
    if (window.confirm("Are you sure you want to validate this delivery? This will update stock levels.")) {
      validateMutation.mutate(id);
    }
  };

  if (deliveriesLoading || productsLoading) return <div className="flex justify-center items-center h-screen">Loading deliveries...</div>;
  if (deliveriesError) return <div className="flex justify-center items-center h-screen">Error loading deliveries: {deliveriesError.message}</div>;

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
              Deliveries
            </h1>
            <p className="text-gray-600 mt-2">Manage outgoing stock to customers</p>
          </div>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]"
            onClick={() => {
              setEditingDelivery(null);
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-5 h-5 mr-2" />
            New Delivery
          </Button>
        </div>

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search deliveries by reference or customer..."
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
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Customer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Items</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries?.map((delivery) => (
                    <tr
                      key={delivery.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center border border-indigo-200">
                            <Truck className="w-5 h-5 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-900">{delivery.ref}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{delivery.customer}</td>
                      <td className="py-4 px-4 text-gray-600">{delivery.date}</td>
                      <td className="py-4 px-4 text-center">
                        <span className="font-medium text-gray-900">{delivery.items}</span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <StatusBadge status={delivery.status} />
                      </td>
                      <td className="py-4 px-4 text-right space-x-2">
                        {delivery.status === 'draft' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-600 hover:bg-green-50"
                            onClick={() => handleValidate(delivery.id)}
                          >
                            Validate
                          </Button>
                        )}
                        {delivery.status === 'draft' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-800"
                              onClick={() => handleEdit(delivery)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800"
                              onClick={() => handleDelete(delivery.id)}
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

        <DeliveryModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingDelivery(null);
          }}
          onSubmit={handleSubmit}
          delivery={editingDelivery}
          products={products}
        />
      </div>
    </PageLayout>
  );
}
