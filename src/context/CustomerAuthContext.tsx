import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { Customer } from "@/types/product";
import {
  ApiError,
  clearCustomerToken,
  getCustomerMe,
  hasCustomerToken,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  updateCustomerProfile,
} from "@/lib/api";

interface CustomerAuthContextType {
  customer: Customer | null;
  isAuthenticated: boolean;
  loading: boolean;
  register: (input: { name: string; email: string; phone: string; password: string }) => Promise<boolean>;
  login: (input: { email: string; password: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  saveProfile: (input: Partial<Customer>) => Promise<boolean>;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!hasCustomerToken()) {
      setCustomer(null);
      return;
    }

    try {
      const me = await getCustomerMe();
      setCustomer(me);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearCustomerToken();
      }
      setCustomer(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await refresh();
      setLoading(false);
    })();
  }, [refresh]);

  const register = useCallback(async (input: { name: string; email: string; phone: string; password: string }) => {
    try {
      const newCustomer = await registerCustomer(input);
      setCustomer(newCustomer);
      return true;
    } catch {
      return false;
    }
  }, []);

  const login = useCallback(async (input: { email: string; password: string }) => {
    try {
      const loggedCustomer = await loginCustomer(input);
      setCustomer(loggedCustomer);
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutCustomer();
    } catch {
      clearCustomerToken();
    }
    setCustomer(null);
  }, []);

  const saveProfile = useCallback(async (input: Partial<Customer>) => {
    try {
      const updated = await updateCustomerProfile(input);
      setCustomer(updated);
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isAuthenticated: Boolean(customer),
        loading,
        register,
        login,
        logout,
        refresh,
        saveProfile,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return ctx;
}
