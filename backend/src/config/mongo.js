import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";
import { env } from "./env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const seedFilePath = join(__dirname, "..", "..", "data", "db.json");

let client;
let database;

function getDatabaseNameFromUri(uri) {
  const tail = uri.split("?")[0] || "";
  const segments = tail.split("/");
  const dbName = segments[segments.length - 1];
  return dbName || "mobile-ecommerce";
}

function withoutMongoId(document) {
  if (!document) return document;
  const { _id, ...rest } = document;
  return rest;
}

function withoutMongoIds(documents) {
  return documents.map(withoutMongoId);
}

async function seedCollectionIfEmpty(collection, docs) {
  if (!Array.isArray(docs) || docs.length === 0) return;
  const count = await collection.countDocuments();
  if (count > 0) return;
  await collection.insertMany(docs);
}

async function seedFromJsonIfNeeded(db) {
  if (!existsSync(seedFilePath)) return;

  const parsed = JSON.parse(readFileSync(seedFilePath, "utf8"));
  const products = Array.isArray(parsed.products) ? parsed.products : [];
  const orders = Array.isArray(parsed.orders) ? parsed.orders : [];
  const customers = Array.isArray(parsed.customers) ? parsed.customers : [];
  const history = Array.isArray(parsed.history) ? parsed.history : [];

  await seedCollectionIfEmpty(db.collection("products"), products);
  await seedCollectionIfEmpty(db.collection("orders"), orders);
  await seedCollectionIfEmpty(db.collection("customers"), customers);
  await seedCollectionIfEmpty(db.collection("history"), history);
}

export async function connectMongo() {
  if (database) return database;

  if (!env.mongoUri) {
    throw new Error("MONGODB_URI is missing in backend/.env");
  }

  const dbName = getDatabaseNameFromUri(env.mongoUri);
  client = new MongoClient(env.mongoUri);
  await client.connect();
  database = client.db(dbName);

  await Promise.all([
    database.collection("products").createIndex({ id: 1 }, { unique: true }),
    database.collection("products").createIndex({ sellerId: 1 }),
    database.collection("orders").createIndex({ id: 1 }, { unique: true }),
    database.collection("customers").createIndex({ id: 1 }, { unique: true }),
    database.collection("customers").createIndex({ email: 1 }, { unique: false }),
    database.collection("sessions").createIndex({ token: 1 }, { unique: true }),
    database.collection("sessions").createIndex({ customerId: 1 }),
    database.collection("history").createIndex({ id: 1 }, { unique: true }),
  ]);

  await seedFromJsonIfNeeded(database);

  return database;
}

export async function getCollections() {
  const db = await connectMongo();
  return {
    products: db.collection("products"),
    orders: db.collection("orders"),
    customers: db.collection("customers"),
    sessions: db.collection("sessions"),
    history: db.collection("history"),
  };
}

export async function closeMongo() {
  if (client) {
    await client.close();
    client = undefined;
    database = undefined;
  }
}

export { withoutMongoId, withoutMongoIds };
