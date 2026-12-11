import "dotenv/config";
import { createServer } from "node:http";
import { app } from "./app.js";
import { env } from "./lib/env.js";
import { prisma } from "./lib/prisma.js";

const server = createServer(app);
let isShuttingDown = false;

server.listen(env.PORT, "127.0.0.1", () => {
  console.info(`SyncSpace API listening on http://127.0.0.1:${env.PORT}`);
  console.info(`Allowed web origins: ${env.webOrigins.join(", ")}`);
  console.info("Phase 4C1 mode: Better Auth, workspace, project and task APIs are enabled.");
  console.info("Document metadata migration is scheduled for Phase 4C2; Yjs still uses local development persistence.");
});

async function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.info(`\nReceived ${signal}; shutting down SyncSpace API...`);

  const forceExit = setTimeout(() => {
    console.error("Graceful shutdown timed out; forcing process exit.");
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async (error) => {
    try {
      await prisma.$disconnect();
      clearTimeout(forceExit);
      if (error) {
        console.error("HTTP server shutdown failed:", error);
        process.exit(1);
      }
      console.info("SyncSpace API stopped cleanly.");
      process.exit(0);
    } catch (disconnectError) {
      console.error("Database disconnect failed:", disconnectError);
      process.exit(1);
    }
  });
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
