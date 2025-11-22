import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusDropdown } from "@/components/StatusDropdown";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, ClipboardList, Pencil, Trash2, RefreshCw, Download, MoreVertical, CheckCircle2, Copy, Eye } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchReceipts, createReceipt, updateReceipt, deleteReceipt, validateReceipt } from "@/api/receipts";
import { fetchProducts } from "@/api/products";
import ReceiptModal from "@/components/ReceiptModal";
import { useToast } from "@/hooks/use-toast";

export default function Receipts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  const { data: receipts, isLoading: receiptsLoading, error: receiptsError, refetch } = useQuery({
    queryKey: ['receipts'],
    queryFn: fetchReceipts,
  });

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReceipt, setEditingReceipt] = useState(null);

  const createMutation = useMutation({
    mutationFn: createReceipt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receipts'] });
      setIsModalOpen(false);
      toast({
        title: "Success",
        description: "Receipt created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create receipt",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ data, id }: { data: any; id: number }) => updateReceipt(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receipts'] });
      setIsModalOpen(false);
      setEditingReceipt(null);
      toast({
        title: "Success",
        description: "Receipt updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update receipt",
        variant: "destructive",
      });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateReceipt(id, { status: status as any }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receipts'] });
      toast({
        title: "Success",
        description: "Status updated successfully",
      });
    },
    onError: (error: unknown) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update status",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteReceipt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receipts'] });
      toast({
        title: "Success",
        description: "Receipt deleted successfully",
      });
    },
    onError: (error: unknown) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete receipt",
        variant: "destructive",
      });
    },
  });

  const validateMutation = useMutation({
    mutationFn: validateReceipt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receipts'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast({
        title: "Success",
        description: "Receipt validated successfully. Stock levels updated.",
      });
    },
    onError: (error: unknown) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to validate receipt",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (data: { supplier?: string; items?: Array<{ productId: number; quantity: number; unitPrice?: number }>; remarks?: string; status?: "draft" | "waiting" | "ready" | "done" }, id?: number) => {
    if (id) {
      await updateMutation.mutateAsync({ data, id });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (receipt: { id: number; ref: string; supplier: string; date: string; items: number; status: "draft" | "waiting" | "ready" | "done" }) => {
    setEditingReceipt(receipt);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this receipt?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleValidate = (id: number) => {
    if (window.confirm("Are you sure you want to validate this receipt? This will update stock levels.")) {
      validateMutation.mutate(id);
    }
  };

  const handleStatusChange = (id: number, newStatus: "draft" | "waiting" | "ready" | "done" | "canceled") => {
    statusMutation.mutate({ id, status: newStatus });
  };

  const handleDuplicate = (receipt: any) => {
    const duplicatedReceipt = {
      ...receipt,
      ref: `${receipt.ref}-COPY`,
    };
    setEditingReceipt(duplicatedReceipt);
    setIsModalOpen(true);
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshed",
      description: "Receipts list updated",
    });
  };

  const filteredReceipts = receipts?.filter((receipt) => {
    const matchesSearch = receipt.ref.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || receipt.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  if (receiptsLoading || productsLoading) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="text-gray-600">Loading receipts...</div>
        </div>
      </PageLayout>
    );
  }

  if (receiptsError) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="text-red-600">Error loading receipts: {(receiptsError as Error).message}</div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 animate-fade-in">
              Receipts
            </h1>
            <p className="text-gray-600 mt-2">Track incoming stock from suppliers</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleRefresh}
              className="gap-2 border-gray-200 hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button
              variant="outline"
              className="gap-2 border-gray-200 hover:bg-gray-50"
            >
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg shadow-lg transition-all hover:scale-[1.02]"
              onClick={() => {
                setEditingReceipt(null);
                setIsModalOpen(true);
              }}
            >
              <Plus className="w-5 h-5 mr-2" />
              New Receipt
            </Button>
          </div>
        </div>

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex gap-4 mb-6 flex-wrap">
              <div className="flex-1 relative min-w-[200px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search receipts by reference or supplier..."
                  className="pl-10 bg-white border-gray-200"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none pr-8"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="waiting">Waiting</option>
                  <option value="ready">Ready</option>
                  <option value="done">Done</option>
                </select>
                <Filter className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Reference</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Supplier</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Items</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceipts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-500">
                        {searchTerm || statusFilter !== "all" 
                          ? "No receipts found matching your filters" 
                          : "No receipts yet. Create your first receipt!"}
                      </td>
                    </tr>
                  ) : (
                    filteredReceipts.map((receipt) => (
                      <tr
                        key={receipt.id}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center border border-indigo-200">
                              <ClipboardList className="w-5 h-5 text-indigo-600" />
                            </div>
                            <span className="font-medium text-gray-900">{receipt.ref}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">{receipt.supplier}</td>
                        <td className="py-4 px-4 text-gray-600">{receipt.date}</td>
                        <td className="py-4 px-4 text-center">
                          <span className="font-medium text-gray-900">{receipt.items}</span>
                        </td>
                        <td className="py-4 px-4 text-center">
                          <StatusDropdown
                            currentStatus={receipt.status}
                            onStatusChange={(newStatus) => handleStatusChange(receipt.id, newStatus)}
                            statuses={['draft', 'waiting', 'ready', 'done']}
                            disabled={receipt.status === 'done'}
                          />
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center gap-2 justify-end">
                            {receipt.status === 'draft' && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-green-600 border-green-600 hover:bg-green-50"
                                onClick={() => handleValidate(receipt.id)}
                              >
                                <CheckCircle2 className="w-4 h-4 mr-1" />
                                Validate
                              </Button>
                            )}
                            <div className="relative">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                                onClick={() => setOpenDropdown(openDropdown === receipt.id ? null : receipt.id)}
                              >
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                              {openDropdown === receipt.id && (
                                <>
                                  <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setOpenDropdown(null)}
                                  />
                                  <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-20">
                                    {receipt.status === 'draft' && (
                                      <>
                                        <button
                                          onClick={() => {
                                            handleEdit(receipt);
                                            setOpenDropdown(null);
                                          }}
                                          className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-gray-100 transition-colors"
                                        >
                                          <Pencil className="w-4 h-4 mr-2" />
                                          Edit Receipt
                                        </button>
                                        <button
                                          onClick={() => {
                                            handleValidate(receipt.id);
                                            setOpenDropdown(null);
                                          }}
                                          className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-gray-100 transition-colors"
                                        >
                                          <CheckCircle2 className="w-4 h-4 mr-2" />
                                          Validate
                                        </button>
                                        <div className="border-t border-gray-200 my-1" />
                                      </>
                                    )}
                                    <button
                                      onClick={() => {
                                        handleDuplicate(receipt);
                                        setOpenDropdown(null);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-gray-100 transition-colors"
                                    >
                                      <Copy className="w-4 h-4 mr-2" />
                                      Duplicate
                                    </button>
                                    <button
                                      onClick={() => setOpenDropdown(null)}
                                      className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-gray-100 transition-colors"
                                    >
                                      <Eye className="w-4 h-4 mr-2" />
                                      View Details
                                    </button>
                                    {receipt.status === 'draft' && (
                                      <>
                                        <div className="border-t border-gray-200 my-1" />
                                        <button
                                          onClick={() => {
                                            handleDelete(receipt.id);
                                            setOpenDropdown(null);
                                          }}
                                          className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-gray-100 transition-colors text-red-600"
                                        >
                                          <Trash2 className="w-4 h-4 mr-2" />
                                          Delete Receipt
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        <ReceiptModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingReceipt(null);
          }}
          onSubmit={handleSubmit}
          receipt={editingReceipt}
          products={products}
        />
      </div>
    </PageLayout>
  );
}
