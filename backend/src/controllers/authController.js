import { env } from "../config/env.js";
import {
  loginCustomer,
  logoutCustomer,
  registerCustomer,
} from "../services/authService.js";
import { getBearerToken } from "../middleware/auth.js";

export async function loginAdminController(req, res, { send }) {
  const username = String(req.body?.username || "");
  const password = String(req.body?.password || "");

  if (username === env.adminUsername && password === env.adminPassword) {
    return send(res, 200, {
      success: true,
      token: env.adminToken,
      admin: { username: env.adminUsername },
    });
  }

  return send(res, 401, { success: false, message: "Invalid credentials" });
}

export async function registerCustomerController(req, res, { send }) {
  const result = await registerCustomer(req.body || {});
  return send(res, 201, { success: true, ...result });
}

export async function loginCustomerController(req, res, { send }) {
  const result = await loginCustomer(req.body || {});
  return send(res, 200, { success: true, ...result });
}

export async function logoutCustomerController(req, res, { send }) {
  const token = getBearerToken(req);
  await logoutCustomer(token);
  return send(res, 200, { success: true });
}

export async function meCustomerController(req, res, { send }) {
  if (!req.currentCustomer) {
    return send(res, 401, { message: "Unauthorized" });
  }

  return send(res, 200, req.currentCustomer);
}
