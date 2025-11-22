import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { InternalTransfer, CreateTransferRequest, UpdateTransferRequest } from "@/api/transfers";
import { Product } from "@/api/products";

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTransferRequest | UpdateTransferRequest, id?: number) => Promise<void>;
  transfer?: InternalTransfer | null;
  products: Product[];
  warehouses: string[]; // This would come from an API in a real implementation
}

export default function TransferModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  transfer, 
  products,
  warehouses = ["Main Storage", "Warehouse A", "Warehouse B", "Retail Store", "Distribution Center"]
}: TransferModalProps) {
  const isEditing = !!transfer;
  const [formData, setFormData] = useState<CreateTransferRequest>({
    source: "",
    destination: "",
    items: [],
  });
  
  const [newItem, setNewItem] = useState({ productId: 0, quantity: 1 });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (transfer) {
      setFormData({
        source: transfer.source || "",
        destination: transfer.destination || "",
        items: [],
      });
    } else {
      setFormData({
        source: "",
        destination: "",
        items: [],
      });
    }
  }, [transfer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNewItemChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewItem(prev => ({
      ...prev,
      [name]: name === 'productId' ? Number(value) : Number(value) || 1
    }));
  };

  const addItem = () => {
    if (!newItem.productId || newItem.quantity <= 0) {
      setErrors({ items: "Please select a product and enter a valid quantity" });
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
    
    setNewItem({ productId: 0, quantity: 1 });
    setErrors({});
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.source) newErrors.source = "Source warehouse is required";
    if (!formData.destination) newErrors.destination = "Destination warehouse is required";
    if (formData.source === formData.destination) newErrors.source = "Source and destination cannot be the same";
    if (formData.items.length === 0) newErrors.items = "At least one item is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    try {
      await onSubmit(formData, transfer?.id);
      onClose();
    } catch (error) {
      console.error("Error submitting transfer:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Transfer" : "Add New Transfer"}</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="source" className="text-right">
              Source *
            </Label>
            <select
              id="source"
              name="source"
              value={formData.source}
              onChange={handleChange}
              className={`col-span-3 p-2 border rounded ${errors.source ? "border-red-500" : "border-gray-300"}`}
            >
              <option value="">Select Source Warehouse</option>
              {warehouses.map(warehouse => (
                <option key={warehouse} value={warehouse}>
                  {warehouse}
                </option>
              ))}
            </select>
            {errors.source && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.source}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="destination" className="text-right">
              Destination *
            </Label>
            <select
              id="destination"
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              className={`col-span-3 p-2 border rounded ${errors.destination ? "border-red-500" : "border-gray-300"}`}
            >
              <option value="">Select Destination Warehouse</option>
              {warehouses.map(warehouse => (
                <option key={warehouse} value={warehouse}>
                  {warehouse}
                </option>
              ))}
            </select>
            {errors.destination && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.destination}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">
              Items *
            </Label>
            <div className="col-span-3 space-y-4">
              <div className="grid grid-cols-12 gap-2">
                <select
                  name="productId"
                  value={newItem.productId}
                  onChange={handleNewItemChange}
                  className="col-span-6 p-2 border rounded"
                >
                  <option value="">Select Product</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
                
                <Input
                  name="quantity"
                  type="number"
                  value={newItem.quantity}
                  onChange={handleNewItemChange}
                  className="col-span-4"
                  placeholder="Quantity"
                  min="1"
                />
                
                <Button type="button" onClick={addItem} className="col-span-2">+</Button>
              </div>
              
              {errors.items && <p className="text-sm text-red-500">{errors.items}</p>}
              
              <div className="mt-2">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-2 py-1">Product</th>
                      <th className="border border-gray-300 px-2 py-1">Quantity</th>
                      <th className="border border-gray-300 px-2 py-1">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.items.map((item, index) => {
                      const product = products.find(p => p.id === item.productId);
                      return (
                        <tr key={index}>
                          <td className="border border-gray-300 px-2 py-1">{product?.name}</td>
                          <td className="border border-gray-300 px-2 py-1">{item.quantity}</td>
                          <td className="border border-gray-300 px-2 py-1">
                            <Button 
                              type="button" 
                              variant="outline" 
                              size="sm" 
                              onClick={() => removeItem(index)}
                              className="text-red-500"
                            >
                              Remove
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={handleSubmit}>
            {isEditing ? "Update Transfer" : "Create Transfer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}