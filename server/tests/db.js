import "dotenv/config";
import mongoose from "mongoose";

export const connect = async () => {
  const uri = process.env.MONGO_URI_TEST;
  // safety: never run tests against the real database
  if (!uri || uri === process.env.MONGO_URI) {
    throw new Error("Set MONGO_URI_TEST to a separate test database");
  }
  await mongoose.connect(uri);
};

export const clearAndClose = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      const collections = await mongoose.connection.db.collections();
      for (const c of collections) await c.deleteMany({});
    }
  } finally {
    await mongoose.disconnect();
  }
};