import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { Product, CreateProductRequest, UpdateProductRequest } from "@/api/products";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProductRequest | UpdateProductRequest, id?: number) => Promise<void>;
  product?: Product | null;
  categories: { id: number; name: string }[];
}

export default function ProductModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  product, 
  categories 
}: ProductModalProps) {
  const isEditing = !!product;
  const [formData, setFormData] = useState<CreateProductRequest & { initialStock?: number }>({
    name: "",
    sku: "",
    categoryId: undefined,
    uom: "units",
    initialStock: 0,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        sku: product.sku,
        categoryId: categories.find(c => c.name === product.category)?.id,
        uom: product.unit,
      });
    } else {
      setFormData({
        name: "",
        sku: "",
        categoryId: undefined,
        uom: "units",
        initialStock: 0,
      });
    }
    setErrors({});
  }, [product, categories, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'categoryId' ? (value ? Number(value) : undefined) : 
              name === 'initialStock' ? Number(value) || 0 : 
              value
    }));
    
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
    
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.sku.trim()) newErrors.sku = "SKU is required";
    if (!formData.categoryId) newErrors.categoryId = "Category is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    try {
      const submitData: CreateProductRequest | UpdateProductRequest = {
        name: formData.name,
        sku: formData.sku,
        categoryId: formData.categoryId,
        uom: formData.uom,
      };
      
      // Add initial stock only for new products
      if (!isEditing && formData.initialStock !== undefined) {
        (submitData as { initialStock?: number }).initialStock = formData.initialStock;
      }
      
      await onSubmit(submitData, product?.id);
      onClose();
    } catch (error: unknown) {
      console.error("Error submitting product:", error);
      setErrors({ submit: error instanceof Error ? error.message : "Failed to save product" });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            {isEditing ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-gray-700">
              Product Name *
            </Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={errors.name ? "border-red-500" : ""}
              placeholder="Enter product name"
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="sku" className="text-sm font-medium text-gray-700">
              SKU *
            </Label>
            <Input
              id="sku"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              className={errors.sku ? "border-red-500" : ""}
              placeholder="Unique SKU code"
            />
            {errors.sku && <p className="text-sm text-red-500">{errors.sku}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="categoryId" className="text-sm font-medium text-gray-700">
              Category *
            </Label>
            <select
              id="categoryId"
              name="categoryId"
              value={formData.categoryId || ""}
              onChange={handleChange}
              className={`w-full p-2 border rounded-lg ${errors.categoryId ? "border-red-500" : "border-gray-300"} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
            >
              <option value="">Select Category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="text-sm text-red-500">{errors.categoryId}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="uom" className="text-sm font-medium text-gray-700">
              Unit of Measure
            </Label>
            <select
              id="uom"
              name="uom"
              value={formData.uom}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="units">Units</option>
              <option value="pcs">Pieces</option>
              <option value="kg">Kilograms</option>
              <option value="g">Grams</option>
              <option value="L">Liters</option>
              <option value="mL">Milliliters</option>
              <option value="bags">Bags</option>
              <option value="boxes">Boxes</option>
            </select>
          </div>

          {!isEditing && (
            <div className="space-y-2">
              <Label htmlFor="initialStock" className="text-sm font-medium text-gray-700">
                Initial Stock
              </Label>
              <Input
                id="initialStock"
                name="initialStock"
                type="number"
                min="0"
                value={formData.initialStock}
                onChange={handleChange}
                className="border-gray-300"
                placeholder="0"
              />
              <p className="text-xs text-gray-500">Set initial stock quantity for this product</p>
            </div>
          )}
          
          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}
        </div>
        
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose} className="border-gray-300">
            Cancel
          </Button>
          <Button 
            type="button" 
            onClick={handleSubmit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {isEditing ? "Update" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
