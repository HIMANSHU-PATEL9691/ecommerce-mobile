import { useAdmin } from "@/context/AdminContext";
import { DataTable } from "@/components/admin/DataTable";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const AdminOrders = () => {
  const { orders, updateOrderStatus, deleteOrder } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredOrders = orders.filter((order) => 
    statusFilter === "all" || order.status === statusFilter as any
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setStatusFilter("all")}>All</Button>
          <Button variant="outline" onClick={() => setStatusFilter("pending")}>Pending</Button>
          <Button variant="outline" onClick={() => setStatusFilter("delivered")}>Delivered</Button>
        </div>
      </div>

      <DataTable 
        data={filteredOrders}
        columns={[
          {
            accessorKey: "id",
            header: "Order ID",
          },
          {
            accessorKey: "userName",
            header: "Customer",
          },
          {
            accessorKey: "orderDate",
            header: "Date",
          },
          {
            accessorKey: "total",
            header: "Total",
            cell: ({ row }) => `₹${row.original.total.toLocaleString()}`,
          },
          {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
          },
          {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => (
              <div className="flex gap-2">
                {row.original.status === "pending" && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => updateOrderStatus(row.original.id, "shipped")}
                  >
                    Ship
                  </Button>
                )}
                {row.original.status === "shipped" && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => updateOrderStatus(row.original.id, "delivered")}
                  >
                    Deliver
                  </Button>
                )}
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={() => deleteOrder(row.original.id)}
                >
                  Delete
                </Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export default AdminOrders;
