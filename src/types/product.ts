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

export interface Order {
  id: string;
  orderDate: string;
  userId: string;
  userName: string;
  items: OrderItem[];
  total: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
}
