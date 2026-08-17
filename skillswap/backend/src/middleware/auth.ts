import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../lib/jwt";
import { unauthorized } from "../lib/httpError";
import { prisma } from "../lib/prisma";

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  if (req.cookies?.token) return req.cookies.token;
  return null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);
    if (!token) throw unauthorized("Sign in required");
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || user.deletedAt) throw unauthorized("Session expired");
    if (user.moderationStatus === "BANNED") throw unauthorized("Account suspended");
    req.userId = user.id;
    prisma.user
      .update({ where: { id: user.id }, data: { lastActiveAt: new Date() } })
      .catch(() => {});
    next();
  } catch {
    next(unauthorized("Sign in required"));
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (user && !user.deletedAt) req.userId = user.id;
    next();
  } catch {
    next();
  }
}
