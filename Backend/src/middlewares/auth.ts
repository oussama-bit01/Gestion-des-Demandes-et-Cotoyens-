import { NextFunction, Request, Response } from "express";
import { UnauthorizedException } from "../exceptions/unauthorized";
import { ErrorCode } from "../exceptions/root";
import { JWT_SECRET } from "../services/config";
import * as jwt from "jsonwebtoken";

const { PrismaClient } = require("@prisma/client");
const globalForPrisma = global as any;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

interface AuthRequest extends Request {
  user?: any;
}

const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return next(
      new UnauthorizedException("Unauthorized", ErrorCode.Unauthorized),
    );
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    const user = await prisma.user.findFirst({
      where: { id: payload.userId },
      include: { citizen: true },
    });
    if (!user) {
      return next(
        new UnauthorizedException("Unauthorized", ErrorCode.Unauthorized),
      );
    }
    req.user = user;
    next();
  } catch (error) {
    next(new UnauthorizedException("Unauthorized", ErrorCode.Unauthorized));
  }
};
export default authMiddleware;

export const adminMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

export const citizenOwnerMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const citizenId = req.params.id;
  if (req.user?.role === "admin") return next();
  if (req.user?.citizen?.id !== citizenId) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};


