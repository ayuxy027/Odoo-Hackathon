import { PageLayout } from "@/components/PageLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusDropdown } from "@/components/StatusDropdown";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter, ArrowRightLeft, Pencil, Trash2, RefreshCw, Download, MoreVertical, CheckCircle2, Copy, Eye } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTransfers, createTransfer, updateTransfer, deleteTransfer, validateTransfer } from "@/api/transfers";
import { fetchProducts } from "@/api/products";
import TransferModal from "@/components/TransferModal";
import { useToast } from "@/hooks/use-toast";

export default function InternalTransfers() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  const { data: transfers, isLoading: transfersLoading, error: transfersError, refetch } = useQuery({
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
      toast({
        title: "Success",
        description: "Transfer created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create transfer",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ data, id }: { data: any; id: number }) => updateTransfer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      setIsModalOpen(false);
      setEditingTransfer(null);
      toast({
        title: "Success",
        description: "Transfer updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update transfer",
        variant: "destructive",
      });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateTransfer(id, { status: status as any }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      toast({
        title: "Success",
        description: "Status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update status",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      toast({
        title: "Success",
        description: "Transfer deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete transfer",
        variant: "destructive",
      });
    },
  });

  const validateMutation = useMutation({
    mutationFn: validateTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast({
        title: "Success",
        description: "Transfer validated successfully. Stock levels updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to validate transfer",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (data: any, id?: number) => {
    if (id) {
      await updateMutation.mutateAsync({ data, id });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (transfer: any) => {
    setEditingTransfer(transfer);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this transfer?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleValidate = (id: number) => {
    if (window.confirm("Are you sure you want to validate this transfer? This will update stock levels.")) {
      validateMutation.mutate(id);
    }
  };

  const handleStatusChange = (id: number, newStatus: "draft" | "waiting" | "ready" | "done" | "canceled") => {
    statusMutation.mutate({ id, status: newStatus });
  };

  const handleDuplicate = (transfer: any) => {
    const duplicatedTransfer = {
      ...transfer,
      ref: `${transfer.ref}-COPY`,
    };
    setEditingTransfer(duplicatedTransfer);
    setIsModalOpen(true);
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshed",
      description: "Transfers list updated",
    });
  };

  const filteredTransfers = transfers?.filter((transfer) => {
    const matchesSearch = transfer.ref.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.destination.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || transfer.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  if (transfersLoading || productsLoading) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="text-gray-600">Loading transfers...</div>
        </div>
      </PageLayout>
    );
  }

  if (transfersError) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="text-red-600">Error loading transfers: {(transfersError as Error).message}</div>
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
              Internal Transfers
            </h1>
            <p className="text-gray-600 mt-2">Transfer stock between locations</p>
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
                setEditingTransfer(null);
                setIsModalOpen(true);
              }}
            >
              <Plus className="w-5 h-5 mr-2" />
              New Transfer
            </Button>
          </div>
        </div>

        <Card className="border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex gap-4 mb-6 flex-wrap">
              <div className="flex-1 relative min-w-[200px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search transfers by reference or location..."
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
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Source</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Destination</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Items</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransfers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-gray-500">
                        {searchTerm || statusFilter !== "all" 
                          ? "No transfers found matching your filters" 
                          : "No transfers yet. Create your first transfer!"}
                      </td>
                    </tr>
                  ) : (
                    filteredTransfers.map((transfer) => (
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
                          <StatusDropdown
                            currentStatus={transfer.status}
                            onStatusChange={(newStatus) => handleStatusChange(transfer.id, newStatus)}
                            statuses={['draft', 'waiting', 'ready', 'done']}
                            disabled={transfer.status === 'done'}
                          />
                        </td>
                        <td className="py-4 px-4 text-gray-600">{transfer.date}</td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center gap-2 justify-end">
                            {transfer.status === 'draft' && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-green-600 border-green-600 hover:bg-green-50"
                                onClick={() => handleValidate(transfer.id)}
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
                                onClick={() => setOpenDropdown(openDropdown === transfer.id ? null : transfer.id)}
                              >
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                              {openDropdown === transfer.id && (
                                <>
                                  <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setOpenDropdown(null)}
                                  />
                                  <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-20">
                                    {transfer.status === 'draft' && (
                                      <>
                                        <button
                                          onClick={() => {
                                            handleEdit(transfer);
                                            setOpenDropdown(null);
                                          }}
                                          className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-gray-100 transition-colors"
                                        >
                                          <Pencil className="w-4 h-4 mr-2" />
                                          Edit Transfer
                                        </button>
                                        <button
                                          onClick={() => {
                                            handleValidate(transfer.id);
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
                                        handleDuplicate(transfer);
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
                                    {transfer.status === 'draft' && (
                                      <>
                                        <div className="border-t border-gray-200 my-1" />
                                        <button
                                          onClick={() => {
                                            handleDelete(transfer.id);
                                            setOpenDropdown(null);
                                          }}
                                          className="w-full text-left px-4 py-2 text-sm flex items-center hover:bg-gray-100 transition-colors text-red-600"
                                        >
                                          <Trash2 className="w-4 h-4 mr-2" />
                                          Delete Transfer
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
