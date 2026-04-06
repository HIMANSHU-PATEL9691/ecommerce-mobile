import { DataTable } from "@/components/admin/DataTable";
import { useAdmin } from "@/context/AdminContext";

const AdminHistory = () => {
  const { history, loading } = useAdmin();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Activity History</h1>
      {loading && <p className="text-sm text-muted-foreground">Loading activity...</p>}
      <DataTable
        data={history}
        columns={[
          {
            accessorKey: "timestamp",
            header: "Date & Time",
            cell: ({ row }) => new Date(row.original.timestamp).toLocaleString(),
          },
          { accessorKey: "entityType", header: "Entity" },
          { accessorKey: "entityId", header: "Entity ID" },
          { accessorKey: "action", header: "Action" },
          { accessorKey: "description", header: "Description" },
        ]}
      />
    </div>
  );
};

export default AdminHistory;
