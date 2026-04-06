import { useAdmin } from "@/context/AdminContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Users, Package, DollarSign } from "lucide-react";
import { useMemo } from "react";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const AdminDashboard = () => {
  const { orders, products, customers, loading } = useAdmin();

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;

    return [
      {
        title: "Total Orders",
        value: totalOrders,
        change: `${pendingOrders} pending`,
        icon: ShoppingCart,
        badge: "All time",
      },
      {
        title: "Total Revenue",
        value: formatCurrency(totalRevenue),
        change: "From all orders",
        icon: DollarSign,
        badge: "Lifetime",
      },
      {
        title: "Active Inventory",
        value: products.length,
        change: "Total SKUs",
        icon: Package,
        badge: "Catalog",
      },
      {
        title: "Customers",
        value: customers.length,
        change: "Registered buyers",
        icon: Users,
      },
    ];
  }, [orders, products, customers]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading dashboard...</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
                {stat.badge && (
                  <div className="flex w-full items-center gap-1 pt-2 text-xs">
                    <Badge variant="outline">{stat.badge}</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {orders.slice(0, 5).map((order) => (
            <div key={order.id} className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="font-medium">{order.userName}</p>
                <p className="text-sm text-muted-foreground">{order.id}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatCurrency(order.total)}</p>
                <Badge variant={order.status === "delivered" ? "default" : "secondary"}>{order.status}</Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
