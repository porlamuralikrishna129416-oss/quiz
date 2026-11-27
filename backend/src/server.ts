import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

try {
  await connectDatabase();
  app.listen(env.PORT, () => console.info(`QuizMaster API listening on port ${env.PORT}`));
} catch (error) {
  console.error("Failed to start QuizMaster API:", error);
  process.exitCode = 1;
}
