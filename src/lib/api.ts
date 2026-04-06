import { Address, Customer, HistoryEvent, Order, PaymentDetails, Product } from "@/types/product";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
const ADMIN_TOKEN_KEY = "adminToken";
const CUSTOMER_TOKEN_KEY = "customerToken";

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

function getCustomerToken() {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function clearCustomerToken() {
  localStorage.removeItem(CUSTOMER_TOKEN_KEY);
}

function withAuth(headers: HeadersInit = {}, authType: "admin" | "customer") {
  const token = authType === "admin" ? getAdminToken() : getCustomerToken();
  if (!token) return headers;

  return {
    ...headers,
    Authorization: `Bearer ${token}`,
  };
}

async function request<T>(path: string, options: RequestInit = {}, authType?: "admin" | "customer"): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(authType ? withAuth(options.headers, authType) : options.headers),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(data.message || "Request failed", response.status);
  }

  return data as T;
}

export async function loginAdmin(username: string, password: string) {
  const data = await request<{ token: string; success: boolean }>("/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

  if (data.token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
  }

  return data.success;
}

export function hasAdminToken() {
  return Boolean(getAdminToken());
}

export function hasCustomerToken() {
  return Boolean(getCustomerToken());
}

export async function registerCustomer(input: { name: string; email: string; phone: string; password: string }) {
  const data = await request<{ success: boolean; token: string; customer: Customer }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (data.token) {
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
  }

  return data.customer;
}

export async function loginCustomer(input: { email: string; password: string }) {
  const data = await request<{ success: boolean; token: string; customer: Customer }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (data.token) {
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
  }

  return data.customer;
}

export async function logoutCustomer() {
  await request<{ success: boolean }>("/auth/logout", { method: "POST" }, "customer");
  clearCustomerToken();
}

export async function getCustomerMe() {
  return request<Customer>("/auth/me", {}, "customer");
}

export async function updateCustomerProfile(input: Partial<Customer>) {
  return request<Customer>("/account/profile", {
    method: "PUT",
    body: JSON.stringify(input),
  }, "customer");
}

export async function getMyOrders() {
  return request<Order[]>("/account/orders", {}, "customer");
}

export async function getProducts() {
  return request<Product[]>("/products");
}

export async function getAdminProducts() {
  return request<Product[]>("/admin/products", {}, "admin");
}

export async function createProduct(product: Partial<Product>) {
  return request<Product>("/admin/products", {
    method: "POST",
    body: JSON.stringify(product),
  }, "admin");
}

export async function editProduct(productId: string, product: Partial<Product>) {
  return request<Product>(`/admin/products/${productId}`, {
    method: "PUT",
    body: JSON.stringify(product),
  }, "admin");
}

export async function removeProduct(productId: string) {
  return request<{ success: boolean }>(`/admin/products/${productId}`, {
    method: "DELETE",
  }, "admin");
}

export async function getAdminOrders() {
  return request<Order[]>("/admin/orders", {}, "admin");
}

export async function updateAdminOrderStatus(orderId: string, status: Order["status"]) {
  return request<Order>(`/admin/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  }, "admin");
}

export async function removeOrder(orderId: string) {
  return request<{ success: boolean }>(`/admin/orders/${orderId}`, {
    method: "DELETE",
  }, "admin");
}

export async function createOrder(input: {
  userId?: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  shippingAddress: Address;
  billingAddress: Address;
  payment: PaymentDetails;
  notes?: string;
  items: Array<{ productId: string; quantity: number }>;
}) {
  return request<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  }, "customer");
}

export async function sellProduct(input: {
  name: string;
  brand: string;
  price: number;
  description: string;
  image: string;
  stock: number;
  condition?: "used";
  usedGrade?: "excellent" | "good" | "fair";
  specs: {
    storage: string;
    ram: string;
    display: string;
    battery: string;
    camera: string;
  };
}) {
  return request<Product>("/account/sell", {
    method: "POST",
    body: JSON.stringify(input),
  }, "customer");
}

export async function getCustomers() {
  return request<Customer[]>("/admin/customers", {}, "admin");
}

export async function getHistory() {
  return request<HistoryEvent[]>("/admin/history", {}, "admin");
}

export { ApiError, API_BASE_URL };
