import { env } from "../config/env.js";
import { getCustomerByToken } from "../services/authService.js";

export function getBearerToken(req) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice(7);
}

export function isAdminRequest(req) {
  const token = getBearerToken(req);
  if (!token) return false;
  return token === env.adminToken;
}

export async function getCustomerFromRequest(req) {
  const token = getBearerToken(req);
  if (!token) return null;
  return getCustomerByToken(token);
}
