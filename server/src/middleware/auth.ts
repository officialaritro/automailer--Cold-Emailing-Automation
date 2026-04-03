import { Request, Response, NextFunction } from "express";
import { auth } from "../config/auth.js";
import { HttpError } from "./errorHandler.js";

export interface AuthRequest extends Request {
  userId?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    image?: string;
    role?: string;
    emailVerified: boolean;
  };
}

export const authenticate = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      throw new HttpError("Authentication required", 401);
    }

    req.userId = session.user.id;
    req.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      image: session.user.image || undefined,
      role: session.user.role || undefined,
      emailVerified: session.user.emailVerified,
    };

    next();
  } catch (error) {
    if (error instanceof HttpError) {
      next(error);
    } else {
      next(new HttpError("Authentication failed", 401));
    }
  }
};
