import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { StockAdjustment, CreateAdjustmentRequest, UpdateAdjustmentRequest } from "@/api/adjustments";
import { Product } from "@/api/products";

interface AdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateAdjustmentRequest | UpdateAdjustmentRequest, id?: number) => Promise<void>;
  adjustment?: StockAdjustment | null;
  products: Product[];
  warehouses: string[]; // This would come from an API in a real implementation
}

export default function AdjustmentModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  adjustment, 
  products,
  warehouses = ["Main Storage", "Warehouse A", "Warehouse B", "Retail Store", "Distribution Center"]
}: AdjustmentModalProps) {
  const isEditing = !!adjustment;
  const [formData, setFormData] = useState<CreateAdjustmentRequest>({
    productId: 0,
    location: "",
    oldQty: 0,
    newQty: 0,
    reason: "",
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (adjustment) {
      // Initialize form data from adjustment prop
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        productId: products.find(p => p.name === adjustment.product)?.id || 0,
        location: adjustment.location || "",
        oldQty: adjustment.oldQty || 0,
        newQty: adjustment.newQty || 0,
        reason: adjustment.reason || "",
      });
    } else {
      setFormData({
        productId: 0,
        location: "",
        oldQty: 0,
        newQty: 0,
        reason: "",
      });
    }
  }, [adjustment, products]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'productId' || name === 'oldQty' || name === 'newQty' ? Number(value) : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.productId) newErrors.productId = "Product is required";
    if (!formData.location) newErrors.location = "Location is required";
    if (formData.reason.trim() === "") newErrors.reason = "Reason is required";
    if (formData.newQty < 0) newErrors.newQty = "New quantity cannot be negative";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    try {
      await onSubmit(formData, adjustment?.id);
      onClose();
    } catch (error) {
      console.error("Error submitting adjustment:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Adjustment" : "Add New Adjustment"}</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="productId" className="text-right">
              Product *
            </Label>
            <select
              id="productId"
              name="productId"
              value={formData.productId}
              onChange={handleChange}
              className={`col-span-3 p-2 border rounded ${errors.productId ? "border-red-500" : "border-gray-300"}`}
            >
              <option value="">Select Product</option>
              {products.map(product => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </select>
            {errors.productId && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.productId}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right">
              Location *
            </Label>
            <select
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className={`col-span-3 p-2 border rounded ${errors.location ? "border-red-500" : "border-gray-300"}`}
            >
              <option value="">Select Location</option>
              {warehouses.map(warehouse => (
                <option key={warehouse} value={warehouse}>
                  {warehouse}
                </option>
              ))}
            </select>
            {errors.location && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.location}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="oldQty" className="text-right">
              Current Qty
            </Label>
            <Input
              id="oldQty"
              name="oldQty"
              type="number"
              value={formData.oldQty}
              onChange={handleChange}
              className={`col-span-3 ${errors.oldQty ? "border-red-500" : ""}`}
              placeholder="Current quantity"
              min="0"
            />
            {errors.oldQty && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.oldQty}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="newQty" className="text-right">
              New Qty *
            </Label>
            <Input
              id="newQty"
              name="newQty"
              type="number"
              value={formData.newQty}
              onChange={handleChange}
              className={`col-span-3 ${errors.newQty ? "border-red-500" : ""}`}
              placeholder="New quantity"
              min="0"
            />
            {errors.newQty && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.newQty}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="reason" className="text-right">
              Reason *
            </Label>
            <Input
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              className={`col-span-3 ${errors.reason ? "border-red-500" : ""}`}
              placeholder="Reason for adjustment"
            />
            {errors.reason && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.reason}</p>}
          </div>
        </div>
        
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={handleSubmit}>
            {isEditing ? "Update Adjustment" : "Create Adjustment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}