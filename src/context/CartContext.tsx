import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { CartItem, Product } from "@/types/product";
import { toast } from "sonner";
import type { Order, OrderItem } from "@/types/product";
import { useAdmin } from "@/context/AdminContext";

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  checkout: () => void;
  totalItems: number;
  totalPrice: number;
}



const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { addOrder } = useAdmin();

  const addToCart = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error("Maximum stock reached");
          return prev;
        }
        toast.success(`Updated ${product.name} quantity`);
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      toast.success(`Added ${product.name} to cart`);
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
    toast.info("Item removed from cart");
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId ? { ...i, quantity } : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const checkout = useCallback(() => {
    if (items.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    const mockUserId = "USR-" + Math.floor(Math.random() * 1000);
    const mockUserName = ["John Doe", "Jane Smith", "Mike Johnson", "Sarah Wilson"][Math.floor(Math.random() * 4)];
    
    const orderItems: OrderItem[] = items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      price: item.product.price,
    }));

    const newOrder: Order = {
      id: "ORD-" + Date.now().toString().slice(-4),
      orderDate: new Date().toISOString().slice(0, 10),
      userId: mockUserId,
      userName: mockUserName,
      items: orderItems,
      total: items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
      status: "pending",
    };

    addOrder(newOrder);
    clearCart();
    toast.success("Order placed successfully! Check Admin > Orders.");
  }, [items]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, checkout, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
