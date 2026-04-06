import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { Customer, HistoryEvent, Order, Product } from "@/types/product";
import {
  ApiError,
  clearAdminToken,
  createProduct,
  editProduct,
  getAdminOrders,
  getAdminProducts,
  getCustomers,
  getHistory,
  getProducts,
  hasAdminToken,
  loginAdmin,
  removeOrder,
  removeProduct,
  updateAdminOrderStatus,
} from "@/lib/api";
import { toast } from "sonner";

interface AdminContextType {
  orders: Order[];
  products: Product[];
  customers: Customer[];
  history: HistoryEvent[];
  loading: boolean;
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order["status"]) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  addProduct: (product: Partial<Product>) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  refreshAdminData: () => Promise<void>;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [history, setHistory] = useState<HistoryEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(() => hasAdminToken());

  const loadPublicProducts = useCallback(async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch {
      toast.error("Unable to load products from backend");
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!hasAdminToken()) return;

    setLoading(true);
    try {
      const [productsData, ordersData, customersData, historyData] = await Promise.all([
        getAdminProducts(),
        getAdminOrders(),
        getCustomers(),
        getHistory(),
      ]);

      setProducts(productsData);
      setOrders(ordersData);
      setCustomers(customersData);
      setHistory(historyData);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Failed to load admin data";
      toast.error(message);
      if (error instanceof ApiError && error.status === 401) {
        clearAdminToken();
        setIsAdmin(false);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicProducts();
    const interval = setInterval(() => {
      void loadPublicProducts();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadPublicProducts]);

  useEffect(() => {
    if (isAdmin) {
      refreshAdminData();
    }
  }, [isAdmin, refreshAdminData]);

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
  };

  const updateOrderStatus = async (orderId: string, status: Order["status"]) => {
    const updated = await updateAdminOrderStatus(orderId, status);
    setOrders((prev) => prev.map((order) => (order.id === orderId ? updated : order)));
    await refreshAdminData();
    toast.success(`Order ${orderId} updated to ${status}`);
  };

  const deleteOrder = async (orderId: string) => {
    await removeOrder(orderId);
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
    await refreshAdminData();
    toast.info("Order deleted");
  };

  const addProduct = async (product: Partial<Product>) => {
    const created = await createProduct(product);
    setProducts((prev) => [created, ...prev]);
    await refreshAdminData();
    toast.success("Product added successfully");
  };

  const updateProduct = async (updatedProduct: Product) => {
    const updated = await editProduct(updatedProduct.id, updatedProduct);
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    await refreshAdminData();
    toast.success("Product updated successfully");
  };

  const deleteProduct = async (productId: string) => {
    await removeProduct(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    await refreshAdminData();
    toast.info("Product removed");
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const success = await loginAdmin(username, password);
      if (success) {
        setIsAdmin(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setIsAdmin(false);
    clearAdminToken();
    setOrders([]);
    setCustomers([]);
    setHistory([]);
    loadPublicProducts();
  };

  return (
    <AdminContext.Provider
      value={{
        orders,
        products,
        customers,
        history,
        loading,
        addOrder,
        updateOrderStatus,
        deleteOrder,
        addProduct,
        updateProduct,
        deleteProduct,
        refreshAdminData,
        isAdmin,
        login,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
