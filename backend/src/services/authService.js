import { getCollections, withoutMongoId, withoutMongoIds } from "../config/mongo.js";
import { prefixedId } from "../utils/id.js";
import { createToken, hashPassword, verifyPassword } from "../utils/security.js";

function toPublicCustomer(customer) {
  if (!customer) return null;
  const clean = withoutMongoId(customer);
  delete clean.passwordHash;
  return clean;
}

export async function registerCustomer(payload) {
  const { customers, sessions } = await getCollections();

  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const phone = String(payload.phone || "").trim();
  const password = String(payload.password || "");

  if (!name || !email || !phone || !password) {
    const error = new Error("Name, email, phone, and password are required");
    error.statusCode = 400;
    throw error;
  }

  if (password.length < 6) {
    const error = new Error("Password must be at least 6 characters");
    error.statusCode = 400;
    throw error;
  }

  const exists = await customers.findOne({ email });
  if (exists) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  const customer = {
    id: prefixedId("CUS"),
    name,
    email,
    phone,
    passwordHash: hashPassword(password),
    totalOrders: 0,
    totalSpent: 0,
    lastOrderDate: "",
    addresses: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await customers.insertOne(customer);

  const token = createToken();
  await sessions.insertOne({
    token,
    customerId: customer.id,
    createdAt: new Date().toISOString(),
  });

  return { token, customer: toPublicCustomer(customer) };
}

export async function loginCustomer(payload) {
  const { customers, sessions } = await getCollections();

  const email = String(payload.email || "").trim().toLowerCase();
  const password = String(payload.password || "");

  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const customer = await customers.findOne({ email });
  if (!customer || !verifyPassword(password, customer.passwordHash)) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const token = createToken();
  await sessions.insertOne({
    token,
    customerId: customer.id,
    createdAt: new Date().toISOString(),
  });

  return { token, customer: toPublicCustomer(customer) };
}

export async function logoutCustomer(token) {
  if (!token) return;
  const { sessions } = await getCollections();
  await sessions.deleteOne({ token });
}

export async function getCustomerByToken(token) {
  if (!token) return null;

  const { sessions, customers } = await getCollections();
  const session = await sessions.findOne({ token });
  if (!session) return null;

  const customer = await customers.findOne({ id: session.customerId });
  return toPublicCustomer(customer);
}

export async function updateCustomerProfile(customerId, payload) {
  const { customers } = await getCollections();

  const update = {
    name: String(payload.name || "").trim(),
    phone: String(payload.phone || "").trim(),
    updatedAt: new Date().toISOString(),
  };

  if (!update.name || !update.phone) {
    const error = new Error("Name and phone are required");
    error.statusCode = 400;
    throw error;
  }

  if (payload.addresses && Array.isArray(payload.addresses)) {
    update.addresses = payload.addresses;
  }

  await customers.updateOne({ id: customerId }, { $set: update });
  const updated = await customers.findOne({ id: customerId });
  return toPublicCustomer(updated);
}

export async function listOrdersForCustomer(customerId) {
  const { orders } = await getCollections();
  const docs = await orders.find({ userId: customerId }).sort({ createdAt: -1, _id: -1 }).toArray();
  return withoutMongoIds(docs);
}
