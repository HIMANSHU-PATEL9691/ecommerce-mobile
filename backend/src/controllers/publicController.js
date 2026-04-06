import { createOrder } from "../services/orderService.js";
import { getProductById, listProducts } from "../services/productService.js";

export async function healthController(_req, res, { send }) {
  return send(res, 200, { ok: true, message: "API is running" });
}

export async function listProductsController(_req, res, { send }) {
  const products = await listProducts();
  return send(res, 200, products);
}

export async function getProductByIdController(req, res, { send, params }) {
  const product = await getProductById(params.id);
  if (!product) {
    return send(res, 404, { message: "Product not found" });
  }

  return send(res, 200, product);
}

export async function createOrderController(req, res, { send }) {
  const order = await createOrder(req.body || {}, req.currentCustomer || null);
  return send(res, 201, order);
}
