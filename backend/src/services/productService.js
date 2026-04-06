import { getCollections, withoutMongoId, withoutMongoIds } from "../config/mongo.js";
import { sanitizeProductInput, validateProductInput } from "../validators/productValidator.js";
import { appendHistory } from "./historyService.js";
import { uuid } from "../utils/id.js";

export async function listProducts() {
  const { products } = await getCollections();
  const docs = await products.find({}).sort({ _id: -1 }).toArray();
  return withoutMongoIds(docs);
}

export async function getProductById(productId) {
  const { products } = await getCollections();
  const product = await products.findOne({ id: productId });
  return withoutMongoId(product) || null;
}

export async function createProduct(input) {
  const { products } = await getCollections();
  const sanitized = sanitizeProductInput(input);
  const validationError = validateProductInput(sanitized);

  if (validationError) {
    const error = new Error(validationError);
    error.statusCode = 400;
    throw error;
  }

  const product = {
    ...sanitized,
    id: uuid(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await products.insertOne(product);

  const actor = product.listedBy === "customer" ? `customer ${product.sellerName || ""}`.trim() : "admin";
  await appendHistory({
    entityType: "product",
    entityId: product.id,
    action: "created",
    description: `Product ${product.name} added by ${actor}`,
  });

  return product;
}

export async function updateProduct(productId, input) {
  const { products } = await getCollections();
  const existing = await products.findOne({ id: productId });

  if (!existing) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  const updated = {
    ...withoutMongoId(existing),
    ...sanitizeProductInput({ ...withoutMongoId(existing), ...input }),
    id: productId,
    updatedAt: new Date().toISOString(),
  };

  const validationError = validateProductInput(updated);
  if (validationError) {
    const error = new Error(validationError);
    error.statusCode = 400;
    throw error;
  }

  await products.updateOne({ id: productId }, { $set: updated });

  await appendHistory({
    entityType: "product",
    entityId: productId,
    action: "updated",
    description: `Product ${updated.name} updated by admin`,
  });

  return updated;
}

export async function deleteProduct(productId) {
  const { products } = await getCollections();
  const deleted = await products.findOne({ id: productId });

  if (!deleted) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  await products.deleteOne({ id: productId });

  await appendHistory({
    entityType: "product",
    entityId: productId,
    action: "deleted",
    description: `Product ${deleted.name} deleted by admin`,
  });

  return { success: true };
}
