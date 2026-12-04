import { Router, type Router as ExpressRouter } from "express";
import { getAuthSession, requireSession } from "../middleware/require-session.js";

export const sessionRouter: ExpressRouter = Router();

sessionRouter.get("/me", requireSession, (_request, response) => {
  const session = getAuthSession(response);
  response.status(200).json({
    data: {
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        emailVerified: session.user.emailVerified,
        image: session.user.image,
      },
      session: {
        id: session.session.id,
        expiresAt: session.session.expiresAt,
      },
    },
  });
});
