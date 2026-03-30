import { Order } from "@/types/product";
import { products } from "./products";

const mockOrders: Order[] = [
  {
    id: "ORD-001",
    orderDate: "2024-04-15",
    userId: "USR-101",
    userName: "John Doe",
    items: [
      {
        product: products[0]!, // iPhone 15 Pro Max
        quantity: 1,
        price: 134900,
      },
    ],
    total: 134900,
    status: "delivered",
  },
  {
    id: "ORD-002",
    orderDate: "2024-04-14",
    userId: "USR-102",
    userName: "Jane Smith",
    items: [
      {
        product: products[1]!, // Galaxy S24 Ultra
        quantity: 1,
        price: 129999,
      },
      {
        product: products[3]!, // OnePlus 12
        quantity: 2,
        price: 64999,
      },
    ],
    total: 319697,
    status: "shipped",
  },
  {
    id: "ORD-003",
    orderDate: "2024-04-13",
    userId: "USR-103",
    userName: "Mike Johnson",
    items: [
      {
        product: products[2]!, // iPhone 14 Pro used
        quantity: 1,
        price: 62999,
      },
    ],
    total: 62999,
    status: "confirmed",
  },
  {
    id: "ORD-004",
    orderDate: "2024-04-12",
    userId: "USR-104",
    userName: "Sarah Wilson",
    items: [
      {
        product: products[4]!, // Galaxy S23 used
        quantity: 1,
        price: 38999,
      },
    ],
    total: 38999,
    status: "cancelled",
  },
  {
    id: "ORD-005",
    orderDate: "2024-04-11",
    userId: "USR-105",
    userName: "David Brown",
    items: [
      {
        product: products[6]!, // iPhone 13 used
        quantity: 1,
        price: 34999,
      },
      {
        product: products[9]!, // Nothing Phone (2)
        quantity: 1,
        price: 44999,
      },
    ],
    total: 79998,
    status: "pending",
  },
];

export default mockOrders;

