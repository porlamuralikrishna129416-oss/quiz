import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI, { dbName: "quizmaster_db" });
  console.info("Connected to MongoDB database quizmaster_db");
}
