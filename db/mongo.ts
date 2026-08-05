import { createRequire } from "module";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const MONGODB_DB = process.env.MONGODB_DB || "linkedin_auto";

let client: any = null;
let db: any = null;

export async function getMongoClient() {
  if (!client) {
    const require = createRequire(import.meta.url);
    const { MongoClient: MongoClientClass } = require("mongodb");
    client = new MongoClientClass(MONGODB_URI);
    await client.connect();
  }
  return client;
}

export async function getMongoDb() {
  if (!db) {
    const mongoClient = await getMongoClient();
    db = mongoClient.db(MONGODB_DB);
  }
  return db;
}
