import { useAdmin } from "@/context/AdminContext";
import { Product } from "@/types/product";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

const AdminProducts = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useAdmin();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formProduct, setFormProduct] = useState<Partial<Product>>({});

  const handleSubmit = () => {
    if (!formProduct.name || !formProduct.price) return;
    
    if (editingProduct) {
      updateProduct({ ...editingProduct, ...formProduct } as Product);
    } else {
      const productToAdd: Product = {
        id: String(Date.now()),
        name: formProduct.name || "",
        brand: formProduct.brand || "Generic",
        price: formProduct.price || 0,
        condition: formProduct.condition || "new",
        description: formProduct.description || "Added via Admin Panel",
        image: formProduct.image || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop",
        stock: formProduct.stock || 10,
        specs: formProduct.specs || { storage: "128GB", ram: "8GB", display: "6.1\"", battery: "4000 mAh", camera: "12MP" },
      };
      addProduct(productToAdd);
    }

    closeDialog();
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingProduct(null);
    setFormProduct({});
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setFormProduct(product);
    setShowAddDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <Dialog open={showAddDialog} onOpenChange={(open) => !open && closeDialog()}>
          <DialogTrigger asChild>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add New Product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription>
                Enter product details. Changes will persist in local storage.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input 
                  id="name" 
                  value={formProduct.name || ""}
                  onChange={(e) => setFormProduct({...formProduct, name: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="brand" className="text-right">Brand</Label>
                <Input 
                  id="brand" 
                  value={formProduct.brand || ""}
                  onChange={(e) => setFormProduct({...formProduct, brand: e.target.value})}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">Price</Label>
                <Input 
                  id="price" 
                  type="number"
                  value={formProduct.price || ""}
                  onChange={(e) => setFormProduct({...formProduct, price: Number(e.target.value)})}
                  className="col-span-3"
                />
              </div>
            </div>
            <Button onClick={handleSubmit}>{editingProduct ? "Update Product" : "Add Product"}</Button>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable 
        data={products}
        columns={[
          {
            accessorKey: "id",
            header: "ID",
          },
          {
            accessorKey: "name",
            header: "Name",
          },
          {
            accessorKey: "brand",
            header: "Brand",
          },
          {
            accessorKey: "price",
            header: "Price",
            cell: ({ row }) => `₹${row.original.price?.toLocaleString()}`,
          },
          {
            accessorKey: "condition",
            header: "Condition",
          },
          {
            accessorKey: "stock",
            header: "Stock",
          },
          {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => startEdit(row.original)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => deleteProduct(row.original.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export default AdminProducts;
