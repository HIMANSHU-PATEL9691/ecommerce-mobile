import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { Address, CartItem, PaymentDetails, Product } from "@/types/product";
import { toast } from "sonner";
import type { Order } from "@/types/product";
import { useAdmin } from "@/context/AdminContext";
import { createOrder } from "@/lib/api";

interface CheckoutPayload {
  fullName: string;
  email: string;
  phone: string;
  shippingAddress: Address;
  billingAddress: Address;
  payment: PaymentDetails;
  notes?: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  checkout: (payload: CheckoutPayload) => Promise<boolean>;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { addOrder, refreshAdminData } = useAdmin();

  const addToCart = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error("Maximum stock reached");
          return prev;
        }
        toast.success(`Updated ${product.name} quantity`);
        return prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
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
    setItems((prev) => prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i)));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const checkout = useCallback(
    async (payload: CheckoutPayload) => {
      if (items.length === 0) {
        toast.error("Cart is empty");
        return false;
      }

      try {
        const orderInput = {
          userName: payload.fullName,
          userEmail: payload.email,
          userPhone: payload.phone,
          shippingAddress: payload.shippingAddress,
          billingAddress: payload.billingAddress,
          payment: payload.payment,
          notes: payload.notes,
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        };

        const newOrder: Order = await createOrder(orderInput);
        addOrder(newOrder);
        await refreshAdminData();
        clearCart();
        toast.success("Order placed successfully. Admin will process and ship it soon.");
        return true;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not place order. Please try again.");
        return false;
      }
    },
    [addOrder, clearCart, items, refreshAdminData]
  );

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
