import { DataTable } from "@/components/admin/DataTable";
import { useAdmin } from "@/context/AdminContext";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const AdminCustomers = () => {
  const { customers, loading } = useAdmin();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
      {loading && <p className="text-sm text-muted-foreground">Loading customers...</p>}
      <DataTable
        data={customers}
        columns={[
          { accessorKey: "id", header: "Customer ID" },
          { accessorKey: "name", header: "Name" },
          { accessorKey: "email", header: "Email" },
          { accessorKey: "totalOrders", header: "Orders" },
          {
            accessorKey: "totalSpent",
            header: "Total Spent",
            cell: ({ row }) => formatCurrency(row.original.totalSpent || 0),
          },
          { accessorKey: "lastOrderDate", header: "Last Order" },
        ]}
      />
    </div>
  );
};

export default AdminCustomers;
