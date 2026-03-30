import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronDown, MoreHorizontal } from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, ReactNode } from "react";

export type ColumnDef<TData> = {
  id?: string;
  accessorKey?: string;
  header?: ReactNode;
  cell?: ({ row }: { row: { original: TData } }) => ReactNode;
};

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
}

export function DataTable<TData>({
  columns,
  data,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<{ id: string; desc: boolean } | null>(null);

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {columns.map((column) => (
            <TableRow key={column.id ?? column.accessorKey ?? 'unknown'}>
              <TableHead className="w-[50px]"></TableHead>
              <TableHead 
                className="h-12 cursor-pointer select-none"
                onClick={() => {
                  if (column.accessorKey) {
                    setSorting((prev) => 
                      prev && prev.id === column.accessorKey 
                        ? { id: column.accessorKey, desc: !prev.desc }
                        : { id: column.accessorKey, desc: false }
                    );
                  }
                }}
              >
                {column.header}
                {sorting?.id === column.accessorKey && (
                  <ChevronDown 
                    className={`ml-1 h-4 w-4 transition-transform ${
                      sorting.desc ? "rotate-180" : ""
                    }`} 
                  />
                )}
              </TableHead>
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {data.map((row, i) => (
            <TableRow key={i} className="hover:bg-muted/50">
              <TableCell className="w-[50px] font-medium">{i + 1}</TableCell>
              {columns.map((column) => (
                <TableCell key={column.id ?? column.accessorKey ?? 'unknown'}>
                  {column.cell ? column.cell({ row: { original: row } }) : String(row[column.accessorKey as any])}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
