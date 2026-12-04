  import { prisma } from "../lib/prisma.js";
import { Router, type Router as ExpressRouter } from "express";

export const healthRouter: ExpressRouter = Router();

// Liveness: confirms that the API process is running. It does not query the DB.
healthRouter.get("/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    service: "syncspace-api",
    timestamp: new Date().toISOString(),
  });
});

// Readiness: confirms the API can reach PostgreSQL before it receives traffic.
healthRouter.get("/ready", async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.status(200).json({
      status: "ready",
      service: "syncspace-api",
      dependencies: { postgres: "ready" },
      timestamp: new Date().toISOString(),
    });
  } catch {
    response.status(503).json({
      status: "not_ready",
      service: "syncspace-api",
      dependencies: { postgres: "unavailable" },
      timestamp: new Date().toISOString(),
    });
  }
});
