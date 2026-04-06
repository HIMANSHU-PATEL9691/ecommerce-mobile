import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { getMyOrders } from "@/lib/api";
import { Order } from "@/types/product";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

const formatDate = (value?: string) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
};

const formatDateTime = (value?: string) => {
  if (!value) return "-";
  return new Date(value).toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function getEtaText(order: Order) {
  if (order.status === "delivered") {
    return `Delivered on ${formatDateTime(order.deliveredAt || order.estimatedDeliveryDate)}`;
  }

  if (order.status === "cancelled") {
    return "Order cancelled";
  }

  const etaRaw = order.estimatedDeliveryDate;
  if (!etaRaw) return "Estimated delivery date not available";

  const now = new Date();
  const etaDate = new Date(etaRaw + "T23:59:59");
  const diffMs = etaDate.getTime() - now.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (days <= 0) return `Expected by ${formatDate(etaRaw)}`;
  if (days === 1) return `Expected in 1 day (${formatDate(etaRaw)})`;
  return `Expected in ${days} days (${formatDate(etaRaw)})`;
}

export default function CustomerProfile() {
  const navigate = useNavigate();
  const { customer, isAuthenticated, logout, saveProfile } = useCustomerAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }

    setName(customer?.name || "");
    setPhone(customer?.phone || "");

    (async () => {
      try {
        const myOrders = await getMyOrders();
        setOrders(myOrders);
        setSelectedOrderId((prev) => prev || myOrders[0]?.id || "");
      } catch {
        setOrders([]);
      }
    })();
  }, [isAuthenticated, navigate, customer]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) || orders[0] || null,
    [orders, selectedOrderId]
  );

  if (!customer) return null;

  const handleSave = async () => {
    await saveProfile({ name, phone });
  };

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Profile</h1>
        <button onClick={() => void logout()} className="rounded border px-4 py-2 text-sm font-semibold">Logout</button>
      </div>

      <div className="rounded-lg border p-4 space-y-3">
        <h2 className="font-semibold">Customer Details</h2>
        <input className="w-full rounded border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" value={customer.email} disabled />
        <input className="w-full rounded border px-3 py-2" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button onClick={() => void handleSave()} className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Save Profile</button>
      </div>

      <div className="rounded-lg border p-4">
        <h2 className="font-semibold mb-3">My Orders</h2>
        <div className="grid gap-4 md:grid-cols-[340px_1fr]">
          <div className="space-y-2 max-h-[420px] overflow-auto pr-1">
            {orders.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
            {orders.map((order) => {
              const selected = selectedOrder?.id === order.id;
              return (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full rounded border p-3 text-left transition-colors ${selected ? "border-primary bg-primary/5" : "hover:bg-muted"}`}
                >
                  <p className="font-medium">{order.id}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.orderDate)} • {order.items.length} items</p>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="font-semibold text-sm">{formatCurrency(order.total)}</p>
                    <p className="text-[10px] uppercase text-muted-foreground">{order.status}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded border p-4">
            {!selectedOrder && <p className="text-sm text-muted-foreground">Select an order to see details.</p>}
            {selectedOrder && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">Order {selectedOrder.id}</h3>
                    <p className="text-xs text-muted-foreground">Placed on {formatDate(selectedOrder.orderDate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold uppercase">{selectedOrder.status}</p>
                    <p className="text-xs text-muted-foreground">{getEtaText(selectedOrder)}</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold mb-2">Items</h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item) => (
                      <div key={`${selectedOrder.id}-${item.product.id}`} className="rounded border p-2 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded border p-3">
                    <h4 className="text-sm font-semibold mb-1">Shipping Address</h4>
                    <p className="text-sm">{selectedOrder.shippingAddress?.fullName || "-"}</p>
                    <p className="text-xs text-muted-foreground">{selectedOrder.shippingAddress?.phone || "-"}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {selectedOrder.shippingAddress?.line1 || ""} {selectedOrder.shippingAddress?.line2 || ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedOrder.shippingAddress?.city || ""}, {selectedOrder.shippingAddress?.state || ""} {selectedOrder.shippingAddress?.postalCode || ""}
                    </p>
                  </div>

                  <div className="rounded border p-3">
                    <h4 className="text-sm font-semibold mb-1">Payment</h4>
                    <p className="text-sm uppercase">{selectedOrder.payment?.method || "-"}</p>
                    <p className="text-xs text-muted-foreground uppercase">Status: {selectedOrder.payment?.status || "-"}</p>
                    {selectedOrder.payment?.transactionId && (
                      <p className="text-xs text-muted-foreground">Txn: {selectedOrder.payment.transactionId}</p>
                    )}
                    <p className="text-sm font-semibold mt-2">Total: {formatCurrency(selectedOrder.total)}</p>
                  </div>
                </div>

                <div className="rounded border p-3">
                  <h4 className="text-sm font-semibold mb-1">Order Timeline</h4>
                  <p className="text-xs text-muted-foreground">Placed: {formatDateTime(selectedOrder.createdAt || selectedOrder.orderDate)}</p>
                  <p className="text-xs text-muted-foreground">Shipped: {formatDateTime(selectedOrder.shippedAt)}</p>
                  <p className="text-xs text-muted-foreground">Delivered: {formatDateTime(selectedOrder.deliveredAt)}</p>
                  <p className="text-xs text-muted-foreground">Estimated delivery: {formatDate(selectedOrder.estimatedDeliveryDate)}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
