import { createServer } from "node:http";
import { env } from "./config/env.js";
import { appHandler } from "./app.js";
import { closeMongo, connectMongo } from "./config/mongo.js";

const server = createServer(appHandler);

async function start() {
  await connectMongo();

  server.listen(env.port, () => {
    console.log(`API server running on http://localhost:${env.port}`);
    console.log(`Mongo URI configured: ${env.mongoUri ? "yes" : "no"}`);
    console.log("Primary data store: MongoDB");
  });
}

async function shutdown() {
  await closeMongo();
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

start().catch((error) => {
  console.error("Failed to start backend:", error.message);
  process.exit(1);
});
