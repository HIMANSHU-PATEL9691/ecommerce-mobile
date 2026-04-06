import { useAdmin } from "@/context/AdminContext";
import { Product } from "@/types/product";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const AdminProducts = () => {
  const { products, addProduct, updateProduct, deleteProduct, loading } = useAdmin();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formProduct, setFormProduct] = useState<Partial<Product>>({});

  const handleSubmit = async () => {
    if (!formProduct.name || !formProduct.price) {
      toast.error("Product name and price are required");
      return;
    }

    try {
      if (editingProduct) {
        await updateProduct({ ...editingProduct, ...formProduct } as Product);
      } else {
        await addProduct({
          name: formProduct.name,
          brand: formProduct.brand || "Generic",
          price: formProduct.price,
          originalPrice: formProduct.originalPrice || undefined,
          condition: formProduct.condition || "new",
          usedGrade: formProduct.condition === "used" ? formProduct.usedGrade || "good" : undefined,
          description: formProduct.description || "Added via admin panel",
          image:
            formProduct.image ||
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop",
          stock: formProduct.stock || 10,
          specs: formProduct.specs || {
            storage: "128GB",
            ram: "8GB",
            display: "6.1\"",
            battery: "4000 mAh",
            camera: "12MP",
          },
        });
      }

      closeDialog();
    } catch {
      toast.error("Unable to save product");
    }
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
              <Plus className="mr-2 h-4 w-4" />
              Add New Product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription>Manage inventory from backend data storage.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={formProduct.name || ""}
                  onChange={(e) => setFormProduct({ ...formProduct, name: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="brand" className="text-right">
                  Brand
                </Label>
                <Input
                  id="brand"
                  value={formProduct.brand || ""}
                  onChange={(e) => setFormProduct({ ...formProduct, brand: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right">
                  Price
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={formProduct.price || ""}
                  onChange={(e) => setFormProduct({ ...formProduct, price: Number(e.target.value) })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="originalPrice" className="text-right">
                  MRP
                </Label>
                <Input
                  id="originalPrice"
                  type="number"
                  value={formProduct.originalPrice || ""}
                  onChange={(e) => setFormProduct({ ...formProduct, originalPrice: Number(e.target.value) || undefined })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="stock" className="text-right">
                  Stock
                </Label>
                <Input
                  id="stock"
                  type="number"
                  value={formProduct.stock || ""}
                  onChange={(e) => setFormProduct({ ...formProduct, stock: Number(e.target.value) })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="condition" className="text-right">
                  Condition
                </Label>
                <select
                  id="condition"
                  value={formProduct.condition || "new"}
                  onChange={(e) =>
                    setFormProduct({
                      ...formProduct,
                      condition: (e.target.value as Product["condition"]) || "new",
                    })
                  }
                  className="col-span-3 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="new">New</option>
                  <option value="used">Used</option>
                </select>
              </div>
              {(formProduct.condition || "new") === "used" && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="usedGrade" className="text-right">
                    Used Grade
                  </Label>
                  <select
                    id="usedGrade"
                    value={formProduct.usedGrade || "good"}
                    onChange={(e) =>
                      setFormProduct({
                        ...formProduct,
                        usedGrade: e.target.value as Product["usedGrade"],
                      })
                    }
                    className="col-span-3 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="excellent">Excellent</option>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                  </select>
                </div>
              )}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="image" className="text-right">
                  Image URL
                </Label>
                <Input
                  id="image"
                  value={formProduct.image || ""}
                  onChange={(e) => setFormProduct({ ...formProduct, image: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">
                  Description
                </Label>
                <textarea
                  id="description"
                  value={formProduct.description || ""}
                  onChange={(e) => setFormProduct({ ...formProduct, description: e.target.value })}
                  className="col-span-3 min-h-20 rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            <Button onClick={() => void handleSubmit()}>
              {editingProduct ? "Update Product" : "Add Product"}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading products...</p>}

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
            cell: ({ row }) => formatCurrency(row.original.price || 0),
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
                <Button variant="destructive" size="sm" onClick={() => void deleteProduct(row.original.id)}>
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
