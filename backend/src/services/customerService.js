import { getCollections, withoutMongoIds } from "../config/mongo.js";

export async function upsertCustomerFromOrder(order) {
  const { customers } = await getCollections();

  await customers.updateOne(
    { $or: [{ id: order.userId }, { email: order.userEmail }] },
    {
      $set: {
        id: order.userId,
        name: order.userName,
        email: order.userEmail,
        lastOrderDate: order.orderDate,
      },
      $inc: {
        totalOrders: 1,
        totalSpent: order.total,
      },
      $setOnInsert: {
        createdAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );
}

export async function listCustomers() {
  const { customers } = await getCollections();
  const docs = await customers.find({}).sort({ lastOrderDate: -1, _id: -1 }).toArray();
  return withoutMongoIds(docs).map((customer) => {
    const { passwordHash, ...rest } = customer;
    return rest;
  });
}
