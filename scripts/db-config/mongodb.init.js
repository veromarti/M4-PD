import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const mongodbClient = new MongoClient(
  "mongodb://veromarti:p8zCyUtKKH3Hv6aU@ac-ajenmto-shard-00-00.kwxpmvj.mongodb.net:27017/pulse_core?tls=true&authSource=admin",
);

let db;

export async function mongodbConnect() {
try {
    if (!db) {
      await mongodbClient.connect();
      console.log("Connected to MongoDB");
      const db = mongodbClient.db(process.env.DATABASE_NAME);
      await db.createCollection("health_check").catch(() => {});

      await mongodbClient.close();
    }
    return db;
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

export function getTicketsCollection() {
  if (!db) {
    throw new Error("Database not initialized. Call connectDB first.");
  }
  return db.collection("tickets");
}