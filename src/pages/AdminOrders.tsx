import { useAdmin } from "@/context/AdminContext";
import { DataTable } from "@/components/admin/DataTable";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const AdminOrders = () => {
  const { orders, updateOrderStatus, deleteOrder, refreshAdminData, loading } = useAdmin();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredOrders = orders.filter((order) => statusFilter === "all" || order.status === statusFilter);

  useEffect(() => {
    void refreshAdminData();
    const interval = setInterval(() => {
      void refreshAdminData();
    }, 10000);

    return () => clearInterval(interval);
  }, [refreshAdminData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => void refreshAdminData()}>Refresh</Button>
          <Button variant="outline" onClick={() => setStatusFilter("all")}>All</Button>
          <Button variant="outline" onClick={() => setStatusFilter("pending")}>Pending</Button>
          <Button variant="outline" onClick={() => setStatusFilter("delivered")}>Delivered</Button>
        </div>
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading orders...</p>}
      {!loading && filteredOrders.length === 0 && (
        <p className="text-sm text-muted-foreground">No orders found. Place an order from checkout, then click Refresh.</p>
      )}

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
            cell: ({ row }) => (
              <div>
                <p className="font-medium">{row.original.userName}</p>
                <p className="text-xs text-muted-foreground">{row.original.userEmail || "No email"}</p>
                <p className="text-xs text-muted-foreground">{row.original.userPhone || "No phone"}</p>
              </div>
            ),
          },
          {
            accessorKey: "orderDate",
            header: "Date",
          },
          {
            accessorKey: "total",
            header: "Total",
            cell: ({ row }) => formatCurrency(row.original.total),
          },
          {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
          },
          {
            id: "shipping",
            header: "Shipping",
            cell: ({ row }) => (
              <div className="text-xs">
                <p>{row.original.shippingAddress?.line1 || "-"}</p>
                <p className="text-muted-foreground">
                  {row.original.shippingAddress?.city || ""} {row.original.shippingAddress?.state || ""}
                </p>
              </div>
            ),
          },
          {
            id: "payment",
            header: "Payment",
            cell: ({ row }) => (
              <div className="text-xs">
                <p className="font-medium uppercase">{row.original.payment?.method || "N/A"}</p>
                <p className="text-muted-foreground uppercase">{row.original.payment?.status || "N/A"}</p>
              </div>
            ),
          },
          {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => (
              <div className="flex gap-2">
                {row.original.status === "pending" && (
                  <Button variant="outline" size="sm" onClick={() => void updateOrderStatus(row.original.id, "confirmed")}>
                    Confirm
                  </Button>
                )}
                {row.original.status === "confirmed" && (
                  <Button variant="outline" size="sm" onClick={() => void updateOrderStatus(row.original.id, "shipped")}>
                    Ship
                  </Button>
                )}
                {row.original.status === "shipped" && (
                  <Button variant="outline" size="sm" onClick={() => void updateOrderStatus(row.original.id, "delivered")}>
                    Deliver
                  </Button>
                )}
                <Button variant="destructive" size="sm" onClick={() => void deleteOrder(row.original.id)}>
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
