export type Condition = "new" | "used";
export type UsedGrade = "excellent" | "good" | "fair";

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  condition: Condition;
  usedGrade?: UsedGrade;
  description: string;
  image: string;
  stock: number;
  sellerId?: string;
  sellerName?: string;
  listedBy?: string;
  specs: {
    storage: string;
    ram: string;
    display: string;
    battery: string;
    camera: string;
  };
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  product: Product;
  quantity: number;
  price: number; // snapshot at order time
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentDetails {
  method: "cod" | "upi" | "card";
  status: "pending" | "paid";
  transactionId?: string;
  cardLast4?: string;
}

export interface Order {
  id: string;
  orderDate: string;
  createdAt?: string;
  estimatedDeliveryDate?: string;
  shippedAt?: string;
  deliveredAt?: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userPhone?: string;
  items: OrderItem[];
  total: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  shippingAddress?: Address;
  billingAddress?: Address;
  payment?: PaymentDetails;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  createdAt: string;
  updatedAt?: string;
  addresses?: Address[];
}

export interface HistoryEvent {
  id: string;
  timestamp: string;
  entityType: "product" | "order" | "customer";
  entityId: string;
  action: string;
  description: string;
}
