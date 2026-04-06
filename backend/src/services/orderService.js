import { ORDER_STATUSES } from "../config/constants.js";
import { getCollections, withoutMongoId, withoutMongoIds } from "../config/mongo.js";
import { appendHistory } from "./historyService.js";
import { upsertCustomerFromOrder } from "./customerService.js";
import {
  normalizeAddress,
  normalizeOrderUser,
  normalizePayment,
  validateNewOrderInput,
} from "../validators/orderValidator.js";
import { prefixedId } from "../utils/id.js";

export async function listOrders() {
  const { orders } = await getCollections();
  const docs = await orders.find({}).sort({ orderDate: -1, _id: -1 }).toArray();
  return withoutMongoIds(docs);
}

export async function createOrder(payload, authenticatedCustomer = null) {
  const mergedPayload = authenticatedCustomer
    ? {
        ...payload,
        userId: authenticatedCustomer.id,
        userName: payload.userName || authenticatedCustomer.name,
        userEmail: payload.userEmail || authenticatedCustomer.email,
        userPhone: payload.userPhone || authenticatedCustomer.phone,
      }
    : payload;

  const validationError = validateNewOrderInput(mergedPayload);
  if (validationError) {
    const error = new Error(validationError);
    error.statusCode = 400;
    throw error;
  }

  const user = normalizeOrderUser(mergedPayload);
  const shippingAddress = normalizeAddress(mergedPayload.shippingAddress, user.name, user.phone);
  const billingAddress = normalizeAddress(mergedPayload.billingAddress, user.name, user.phone);
  const payment = normalizePayment(mergedPayload.payment);
  const notes = String(mergedPayload.notes || "").trim();

  const { products, orders } = await getCollections();
  const orderItems = [];

  for (const item of mergedPayload.items) {
    const quantity = Number(item.quantity || 1);
    if (!Number.isFinite(quantity) || quantity < 1) continue;

    const product = await products.findOne({ id: item.productId });
    if (!product) continue;

    const stockUpdate = await products.updateOne(
      { id: item.productId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity }, $set: { updatedAt: new Date().toISOString() } }
    );

    if (stockUpdate.modifiedCount === 0) continue;

    orderItems.push({
      product: {
        id: product.id,
        name: product.name,
        brand: product.brand,
      },
      quantity,
      price: product.price,
    });
  }

  if (orderItems.length === 0) {
    const error = new Error("No valid order items found");
    error.statusCode = 400;
    throw error;
  }

  const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const now = new Date();
  const estimatedDelivery = new Date(now);
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

  const order = {
    id: prefixedId("ORD"),
    orderDate: now.toISOString().slice(0, 10),
    estimatedDeliveryDate: estimatedDelivery.toISOString().slice(0, 10),
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userPhone: user.phone,
    items: orderItems,
    total,
    status: "pending",
    shippingAddress,
    billingAddress,
    payment,
    notes,
    createdAt: new Date().toISOString(),
  };

  await orders.insertOne(order);
  await upsertCustomerFromOrder(order);

  await appendHistory({
    entityType: "order",
    entityId: order.id,
    action: "created",
    description: `Order ${order.id} placed by ${order.userName} (${order.payment.method.toUpperCase()})`,
  });

  return order;
}

export async function updateOrderStatus(orderId, status) {
  if (!ORDER_STATUSES.includes(status)) {
    const error = new Error("Invalid status");
    error.statusCode = 400;
    throw error;
  }

  const { orders } = await getCollections();
  const existing = await orders.findOne({ id: orderId });

  if (!existing) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  const updated = {
    ...withoutMongoId(existing),
    status,
    updatedAt: new Date().toISOString(),
  };

  if (status === "shipped") {
    updated.shippedAt = new Date().toISOString();
  }

  if (status === "delivered") {
    updated.deliveredAt = new Date().toISOString();
  }

  await orders.updateOne({
    id: orderId
  }, {
    $set: {
      status: updated.status,
      updatedAt: updated.updatedAt,
      shippedAt: updated.shippedAt || existing.shippedAt,
      deliveredAt: updated.deliveredAt || existing.deliveredAt,
    }
  });

  await appendHistory({
    entityType: "order",
    entityId: orderId,
    action: "status-updated",
    description: `Order ${orderId} status changed to ${status}`,
  });

  return updated;
}

export async function deleteOrder(orderId) {
  const { orders } = await getCollections();
  const existing = await orders.findOne({ id: orderId });

  if (!existing) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  await orders.deleteOne({ id: orderId });

  await appendHistory({
    entityType: "order",
    entityId: orderId,
    action: "deleted",
    description: `Order ${orderId} deleted by admin`,
  });

  return { success: true };
}

export async function getDashboardStats() {
  const { products, orders, customers } = await getCollections();

  const [totalProducts, totalOrders, totalCustomers, revenueAgg] = await Promise.all([
    products.countDocuments(),
    orders.countDocuments(),
    customers.countDocuments(),
    orders.aggregate([{ $group: { _id: null, totalRevenue: { $sum: "$total" } } }]).toArray(),
  ]);

  return {
    totalProducts,
    totalOrders,
    totalCustomers,
    totalRevenue: revenueAgg[0]?.totalRevenue || 0,
  };
}
