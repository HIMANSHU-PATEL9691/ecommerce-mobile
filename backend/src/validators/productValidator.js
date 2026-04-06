export function sanitizeProductInput(payload = {}) {
  return {
    name: String(payload.name || "").trim(),
    brand: String(payload.brand || "Generic").trim() || "Generic",
    price: Number(payload.price || 0),
    originalPrice: payload.originalPrice ? Number(payload.originalPrice) : undefined,
    condition: payload.condition === "used" ? "used" : "new",
    usedGrade: payload.usedGrade,
    description: String(payload.description || ""),
    image: String(payload.image || ""),
    stock: Number(payload.stock || 0),
    specs: {
      storage: String(payload.specs?.storage || "N/A"),
      ram: String(payload.specs?.ram || "N/A"),
      display: String(payload.specs?.display || "N/A"),
      battery: String(payload.specs?.battery || "N/A"),
      camera: String(payload.specs?.camera || "N/A"),
    },
    sellerId: payload.sellerId ? String(payload.sellerId) : undefined,
    sellerName: payload.sellerName ? String(payload.sellerName) : undefined,
    listedBy: payload.listedBy ? String(payload.listedBy) : undefined,
  };
}

export function validateProductInput(product) {
  if (!product.name) return "Product name is required";
  if (!Number.isFinite(product.price) || product.price <= 0) return "Valid price is required";
  if (!Number.isFinite(product.stock) || product.stock < 0) return "Valid stock is required";
  return null;
}
