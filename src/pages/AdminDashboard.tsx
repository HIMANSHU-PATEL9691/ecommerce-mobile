import { useAdmin } from "@/context/AdminContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Users, Package, DollarSign } from "lucide-react";
import { useMemo } from "react";

const AdminDashboard = () => {
  const { orders, products } = useAdmin();

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
    const uniqueUsers = new Set(orders.map((o) => o.userId)).size;

    return [
      {
        title: "Total Orders",
        value: totalOrders,
        change: "+20.1%",
        icon: ShoppingCart,
        badge: "All time",
      },
      {
        title: "Total Revenue",
        value: `₹${totalRevenue.toLocaleString()}`,
        change: "+201.1%",
        icon: DollarSign,
        badge: "Lifetime",
      },
      {
        title: "Active Inventory",
        value: products.length,
        change: "+12",
        icon: Package,
        badge: "Skus",
      },
      {
        title: "Customers",
        value: uniqueUsers,
        change: "+18.8%",
        icon: Users,
        changeType: "positive" as const,
      },
    ];
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      </div>

      {/* Stats Cards */}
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
                <p className="text-xs text-muted-foreground">
                  {stat.changeType === "positive" ? "+" : ""}{stat.change} from last month
                </p>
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

      {/* Recent Orders Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {orders.slice(0, 5).map((order) => (
            <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">{order.userName}</p>
                <p className="text-sm text-muted-foreground">{order.id}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">₹{order.total.toLocaleString()}</p>
                <Badge variant={order.status === "delivered" ? "default" : "secondary"}>
                  {order.status}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
