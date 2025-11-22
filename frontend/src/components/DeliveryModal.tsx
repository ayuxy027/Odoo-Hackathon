import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { Delivery, CreateDeliveryRequest, UpdateDeliveryRequest } from "@/api/deliveries";
import { Product } from "@/api/products";

interface DeliveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateDeliveryRequest | UpdateDeliveryRequest, id?: number) => Promise<void>;
  delivery?: Delivery | null;
  products: Product[];
}

export default function DeliveryModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  delivery, 
  products 
}: DeliveryModalProps) {
  const isEditing = !!delivery;
  const [formData, setFormData] = useState<CreateDeliveryRequest>({
    customer: "",
    items: [],
    remarks: "",
  });
  
  const [newItem, setNewItem] = useState({ productId: 0, quantity: 1, unitPrice: 0 });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (delivery) {
      // For editing, we'd need to fetch the full delivery details
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        customer: delivery.customer || "",
        items: [],
        remarks: "",
      });
    } else {
      setFormData({
        customer: "",
        items: [],
        remarks: "",
      });
    }
  }, [delivery]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      [name]: name === 'productId' || name === 'quantity' ? Number(value) : Number(value) || 0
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
    
    setNewItem({ productId: 0, quantity: 1, unitPrice: 0 });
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
    
    if (!formData.customer.trim()) newErrors.customer = "Customer is required";
    if (formData.items.length === 0) newErrors.items = "At least one item is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    try {
      await onSubmit(formData, delivery?.id);
      onClose();
    } catch (error) {
      console.error("Error submitting delivery:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-2xl xl:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Delivery" : "Add New Delivery"}</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="customer" className="text-right">
              Customer *
            </Label>
            <Input
              id="customer"
              name="customer"
              value={formData.customer}
              onChange={handleChange}
              className={`col-span-3 ${errors.customer ? "border-red-500" : ""}`}
              placeholder="Customer Name"
            />
            {errors.customer && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.customer}</p>}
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
                  className="col-span-5 p-2 border rounded"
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
                  className="col-span-3"
                  placeholder="Quantity"
                  min="1"
                />
                
                <Input
                  name="unitPrice"
                  type="number"
                  step="0.01"
                  value={newItem.unitPrice}
                  onChange={handleNewItemChange}
                  className="col-span-3"
                  placeholder="Price"
                />
                
                <Button type="button" onClick={addItem} className="col-span-1">+</Button>
              </div>
              
              {errors.items && <p className="text-sm text-red-500">{errors.items}</p>}
              
              <div className="mt-2">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-2 py-1">Product</th>
                      <th className="border border-gray-300 px-2 py-1">Quantity</th>
                      <th className="border border-gray-300 px-2 py-1">Price</th>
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
                          <td className="border border-gray-300 px-2 py-1">{item.unitPrice?.toFixed(2)}</td>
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
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="remarks" className="text-right">
              Remarks
            </Label>
            <Input
              id="remarks"
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              className="col-span-3"
              placeholder="Additional remarks"
            />
          </div>
        </div>
        
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={handleSubmit}>
            {isEditing ? "Update Delivery" : "Create Delivery"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}