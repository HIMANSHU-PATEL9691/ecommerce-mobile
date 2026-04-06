import { randomUUID } from "node:crypto";

export function uuid() {
  return randomUUID();
}

export function prefixedId(prefix) {
  return `${prefix}-${Date.now().toString().slice(-8)}`;
}
