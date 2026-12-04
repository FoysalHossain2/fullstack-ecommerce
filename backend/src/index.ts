import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./db/connection.js";
import { getEnv } from "./config/env.js";
import { logger } from "./config/logger.js";
import { configureCloudinary } from "./config/cloudinary.js";

async function main(): Promise<void> {
  const env = getEnv();
  configureCloudinary();
  await connectDatabase(env.MONGODB_URI);

  const server = createApp(env).listen(env.PORT, () => {
    logger.info(`API listening on :${env.PORT}`);
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, "shutting down");
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((err) => {
  logger.fatal({ err }, "failed to start");
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  logger.error({ reason }, "unhandled rejection");
});
