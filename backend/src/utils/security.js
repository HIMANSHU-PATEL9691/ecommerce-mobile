import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function createToken() {
  return randomBytes(32).toString("hex");
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hashed = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hashed}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, key] = storedHash.split(":");
  const hashedBuffer = scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, "hex");

  if (keyBuffer.length !== hashedBuffer.length) return false;
  return timingSafeEqual(keyBuffer, hashedBuffer);
}
