import { listCustomers } from "../services/customerService.js";
import { listHistory } from "../services/historyService.js";
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from "../services/productService.js";
import {
  deleteOrder,
  getDashboardStats,
  listOrders,
  updateOrderStatus,
} from "../services/orderService.js";

export async function dashboardController(_req, res, { send }) {
  const stats = await getDashboardStats();
  return send(res, 200, stats);
}

export async function adminListProductsController(_req, res, { send }) {
  const products = await listProducts();
  return send(res, 200, products);
}

export async function adminCreateProductController(req, res, { send }) {
  const product = await createProduct(req.body || {});
  return send(res, 201, product);
}

export async function adminUpdateProductController(req, res, { send, params }) {
  const product = await updateProduct(params.id, req.body || {});
  return send(res, 200, product);
}

export async function adminDeleteProductController(_req, res, { send, params }) {
  const result = await deleteProduct(params.id);
  return send(res, 200, result);
}

export async function adminListOrdersController(_req, res, { send }) {
  const orders = await listOrders();
  return send(res, 200, orders);
}

export async function adminUpdateOrderStatusController(req, res, { send, params }) {
  const order = await updateOrderStatus(params.id, req.body?.status);
  return send(res, 200, order);
}

export async function adminDeleteOrderController(_req, res, { send, params }) {
  const result = await deleteOrder(params.id);
  return send(res, 200, result);
}

export async function adminListCustomersController(_req, res, { send }) {
  const customers = await listCustomers();
  return send(res, 200, customers);
}

export async function adminListHistoryController(_req, res, { send }) {
  const history = await listHistory();
  return send(res, 200, history);
}
