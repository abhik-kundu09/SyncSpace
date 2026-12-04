import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler, Response } from "express";
import { auth } from "../lib/auth.js";

type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

declare global {
  namespace Express {
    interface Locals {
      authSession?: AuthSession;
    }
  }
}

/** Validate the opaque Better Auth session cookie against the auth database. */
export const requireSession: RequestHandler = async (request, response, next) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (!session) {
      response.status(401).json({
        error: {
          code: "UNAUTHENTICATED",
          message: "Sign in to continue.",
        },
      });
      return;
    }

    response.locals.authSession = session;
    next();
  } catch (error) {
    next(error);
  }
};

export function getAuthSession(response: Response): AuthSession {
  const session = response.locals.authSession;
  if (!session) {
    throw new Error("Authenticated session is missing. Ensure requireSession runs first.");
  }
  return session;
}
