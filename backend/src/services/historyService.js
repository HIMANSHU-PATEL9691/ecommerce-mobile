import { uuid } from "../utils/id.js";
import { getCollections, withoutMongoIds } from "../config/mongo.js";

export async function appendHistory({ entityType, entityId, action, description }) {
  const { history } = await getCollections();

  await history.insertOne({
    id: uuid(),
    timestamp: new Date().toISOString(),
    entityType,
    entityId,
    action,
    description,
  });
}

export async function listHistory() {
  const { history } = await getCollections();
  const docs = await history.find({}).sort({ timestamp: -1, _id: -1 }).toArray();
  return withoutMongoIds(docs);
}
