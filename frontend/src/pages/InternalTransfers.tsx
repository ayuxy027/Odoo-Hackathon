import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, ArrowRightLeft, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTransfers, createTransfer, updateTransfer, deleteTransfer, validateTransfer } from "@/api/transfers";
import { fetchProducts } from "@/api/products";
import TransferModal from "@/components/TransferModal";

export default function InternalTransfers() {
  const queryClient = useQueryClient();

  const { data: transfers, isLoading: transfersLoading, error: transfersError } = useQuery({
    queryKey: ['transfers'],
    queryFn: fetchTransfers,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState(null);

  const createMutation = useMutation({
    mutationFn: createTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      setIsModalOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ data, id }) => updateTransfer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      setIsModalOpen(false);
      setEditingTransfer(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
    },
  });

  const validateMutation = useMutation({
    mutationFn: validateTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
    },
  });

  const handleSubmit = async (data, id) => {
    if (id) {
      await updateMutation.mutateAsync({ data, id });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (transfer) => {
    setEditingTransfer(transfer);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this transfer?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleValidate = (id) => {
    if (window.confirm("Are you sure you want to validate this transfer? This will update stock levels.")) {
      validateMutation.mutate(id);
    }
  };

  if (transfersLoading || productsLoading) return <div className="flex justify-center items-center h-screen">Loading transfers...</div>;
  if (transfersError) return <div className="flex justify-center items-center h-screen">Error loading transfers: {transfersError.message}</div>;

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
              Internal Transfers
            </h1>
            <p className="text-gray-600 mt-2">Transfer stock between locations</p>
          </div>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]"
            onClick={() => {
              setEditingTransfer(null);
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-5 h-5 mr-2" />
            New Transfer
          </Button>
        </div>

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search transfers by reference or location..."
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
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Source</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Destination</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Items</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transfers?.map((transfer) => (
                    <tr
                      key={transfer.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center border border-indigo-200">
                            <ArrowRightLeft className="w-5 h-5 text-indigo-600" />
                          </div>
                          <span className="font-medium text-gray-900">{transfer.ref}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{transfer.source}</td>
                      <td className="py-4 px-4 text-gray-600">{transfer.destination}</td>
                      <td className="py-4 px-4 text-center">
                        <span className="font-medium text-gray-900">{transfer.items}</span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <StatusBadge status={transfer.status} />
                      </td>
                      <td className="py-4 px-4 text-gray-600">{transfer.date}</td>
                      <td className="py-4 px-4 text-right space-x-2">
                        {transfer.status === 'draft' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-600 hover:bg-green-50"
                            onClick={() => handleValidate(transfer.id)}
                          >
                            Validate
                          </Button>
                        )}
                        {transfer.status === 'draft' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-800"
                              onClick={() => handleEdit(transfer)}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-800"
                              onClick={() => handleDelete(transfer.id)}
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

        <TransferModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTransfer(null);
          }}
          onSubmit={handleSubmit}
          transfer={editingTransfer}
          products={products}
        />
      </div>
    </PageLayout>
  );
}

