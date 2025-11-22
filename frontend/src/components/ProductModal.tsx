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
  const [formData, setFormData] = useState<CreateProductRequest>({
    name: "",
    sku: "",
    description: "",
    categoryId: undefined,
    uom: "units",
    price: 0,
    cost: 0,
    supplier: "",
    reorderLevel: 10,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      // For editing, we would typically fetch the full product details
      // For now, we'll use what's available in the product prop
      setFormData({
        name: product.name,
        sku: product.sku,
        description: "",
        categoryId: categories.find(c => c.name === product.category)?.id,
        uom: product.unit,
        price: 0, // These would come from the full product details via separate API call
        cost: 0,  // These would come from the full product details via separate API call
        supplier: "",
        reorderLevel: 10, // This would come from the full product details via separate API call
      });
    } else {
      setFormData({
        name: "",
        sku: "",
        description: "",
        categoryId: undefined,
        uom: "units",
        price: 0,
        cost: 0,
        supplier: "",
        reorderLevel: 10,
      });
    }
  }, [product, categories]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Id') ? Number(value) : 
              name.includes('Level') || name.includes('price') || name.includes('cost') ? Number(value) || 0 : 
              value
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
    
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.sku.trim()) newErrors.sku = "SKU is required";
    if (!formData.categoryId) newErrors.categoryId = "Category is required";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    try {
      await onSubmit(formData, product?.id);
      onClose();
    } catch (error) {
      console.error("Error submitting product:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Product" : "Add New Product"}</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name *
            </Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`col-span-3 ${errors.name ? "border-red-500" : ""}`}
              placeholder="Product Name"
            />
            {errors.name && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.name}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="sku" className="text-right">
              SKU *
            </Label>
            <Input
              id="sku"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              className={`col-span-3 ${errors.sku ? "border-red-500" : ""}`}
              placeholder="Unique SKU"
            />
            {errors.sku && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.sku}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="categoryId" className="text-right">
              Category *
            </Label>
            <select
              id="categoryId"
              name="categoryId"
              value={formData.categoryId || ""}
              onChange={handleChange}
              className={`col-span-3 p-2 border rounded ${errors.categoryId ? "border-red-500" : "border-gray-300"}`}
            >
              <option value="">Select Category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="col-start-2 col-span-3 text-sm text-red-500">{errors.categoryId}</p>}
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="uom" className="text-right">
              Unit of Measure
            </Label>
            <Input
              id="uom"
              name="uom"
              value={formData.uom}
              onChange={handleChange}
              className="col-span-3"
              placeholder="e.g. units, kg, pcs"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="price" className="text-right">
              Price
            </Label>
            <Input
              id="price"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              className="col-span-3"
              placeholder="0.00"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="cost" className="text-right">
              Cost
            </Label>
            <Input
              id="cost"
              name="cost"
              type="number"
              value={formData.cost}
              onChange={handleChange}
              className="col-span-3"
              placeholder="0.00"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="reorderLevel" className="text-right">
              Reorder Level
            </Label>
            <Input
              id="reorderLevel"
              name="reorderLevel"
              type="number"
              value={formData.reorderLevel}
              onChange={handleChange}
              className="col-span-3"
              placeholder="10"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="supplier" className="text-right">
              Supplier
            </Label>
            <Input
              id="supplier"
              name="supplier"
              value={formData.supplier}
              onChange={handleChange}
              className="col-span-3"
              placeholder="Supplier Name"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Input
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="col-span-3"
              placeholder="Product Description"
            />
          </div>
        </div>
        
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={handleSubmit}>
            {isEditing ? "Update Product" : "Create Product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}