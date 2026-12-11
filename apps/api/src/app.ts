import { randomUUID } from "node:crypto";
import cors from "cors";
import express, { type Express } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { env } from "./lib/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { healthRouter } from "./routes/health.routes.js";
import { sessionRouter } from "./routes/session.routes.js";
import { workspacesRouter } from "./routes/workspaces.routes.js";
import { projectsRouter } from "./routes/projects.routes.js";

export const app: Express = express();

app.disable("x-powered-by");

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Non-browser clients (PowerShell and local health checks) do not send Origin.
      if (!origin || env.webOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id", "X-Requested-With"],
    exposedHeaders: ["X-Request-Id"],
    maxAge: 600,
  }),
);

app.use((request, response, next) => {
  const suppliedId = request.header("x-request-id");
  const requestId = suppliedId && /^[a-zA-Z0-9._-]{1,100}$/.test(suppliedId)
    ? suppliedId
    : randomUUID();
  response.setHeader("X-Request-Id", requestId);
  response.locals.requestId = requestId;
  next();
});

// Better Auth must receive the raw request stream. Mount it before express.json().
// Express 5 uses the named wildcard syntax `*splat`.
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));

const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many requests. Please try again shortly.",
    },
  },
});

app.use("/api/v1", apiLimiter);
app.use("/api/v1", healthRouter);
app.use("/api/v1", sessionRouter);
app.use("/api/v1", workspacesRouter);
app.use("/api/v1", projectsRouter);
app.use(notFound);
app.use(errorHandler);
