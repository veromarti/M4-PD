import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const mongodbClient = new MongoClient(process.env.MONGO_URI);

export async function migrateMongo() {

    await mongodbClient.connect();

    const db = mongodbClient.db(process.env.DATABASE_NAME);

    await db.createCollection("logs").catch(()=>{});

    await mongodbClient.close();
}