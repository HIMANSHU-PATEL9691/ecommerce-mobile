import {
  listOrdersForCustomer,
  updateCustomerProfile,
} from "../services/authService.js";
import { createProduct } from "../services/productService.js";

export async function customerProfileController(req, res, { send }) {
  return send(res, 200, req.currentCustomer);
}

export async function updateCustomerProfileController(req, res, { send }) {
  const updated = await updateCustomerProfile(req.currentCustomer.id, req.body || {});
  return send(res, 200, updated);
}

export async function customerOrdersController(req, res, { send }) {
  const orders = await listOrdersForCustomer(req.currentCustomer.id);
  return send(res, 200, orders);
}

export async function customerSellProductController(req, res, { send }) {
  const customer = req.currentCustomer;
  const payload = req.body || {};

  const product = await createProduct({
    ...payload,
    condition: "used",
    listedBy: "customer",
    sellerId: customer.id,
    sellerName: customer.name,
  });

  return send(res, 201, product);
}
