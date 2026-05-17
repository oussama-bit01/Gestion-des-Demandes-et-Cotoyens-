import { NextFunction, Request, Response } from "express";
import { hashSync, compareSync } from "bcrypt";
import * as jwt from "jsonwebtoken";
import { JWT_SECRET } from "../services/config";
import { BadRequestException } from "../exceptions/bad-request";
import { ErrorCode } from "../exceptions/root";
import { NotFoundException } from "../exceptions/not-found";

const { PrismaClient } = require("@prisma/client");
const globalForPrisma = global as any;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

interface AuthRequest extends Request {
  user?: any;
}

exports.register = async (req: Request, res: Response, next: NextFunction) => {
  const { username, email, password, role, citizenId } = req.body;
  const user = await prisma.user.findFirst({
    where: { email },
  });
  if (user) {
    throw new BadRequestException(
      "User already exsits!",
      ErrorCode.USER_ALREADY_EXISTS,
    );
  }

  const NewUser = await prisma.user.create({
    data: {
      username,
      email,
      password: hashSync(password, 10),
      role: "citizen",
    },
  });
  const { password: _, ...userWithoutPassword } = NewUser;
  res.json({ user: userWithoutPassword });
};

exports.login = async (req: Request, res: Response, next: NextFunction) => {
  const { email, password } = req.body;
  const user = await prisma.user.findFirst({
    where: { email },
    include: { citizen: true },
  });
  if (!user) {
    throw new NotFoundException("User not found!", ErrorCode.USER_NOT_FOUND);
  }
  if (!compareSync(password, user.password)) {
    throw new NotFoundException(
      "Password Incorrect!",
      ErrorCode.INCORRECT_PASSWORD,
    );
  }
  const { password: _, ...userWithoutPassword } = user;
  const token = jwt.sign(
    {
      userId: user.id,
    },
    JWT_SECRET as string,
    { expiresIn: "7d" },
  );
  res.json({ user: userWithoutPassword, token });
};
exports.me = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction,
) => {
  res.json(req.user);
};
exports.completeProfile = async (req: AuthRequest, res: Response) => {
  const { nom, prenom, email } = req.body;
  const userId = req.user.id;
  const existing = await prisma.citizen.findFirst({ where: { userId } });
  if (existing) {
    throw new BadRequestException(
      "Citzen already exsits!",
      ErrorCode.CITIZEN_ALREADY_HAVE_USER,
    );
  }
  const NewCitizen = await prisma.citizen.create({
    data: { nom, prenom, email, user: { connect: { id: userId } } },
  });
  res.json({
    Message: "citizen created!",
    citizen: NewCitizen,
  });
};
exports.changePassword = async (req: AuthRequest, res: Response) => {
  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findFirst({ where: { id: userId } });
  
  if (!compareSync(currentPassword, user.password)) {
    throw new BadRequestException("Current password incorrect", ErrorCode.INCORRECT_PASSWORD);
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { password: hashSync(newPassword, 10) },
  });
  
  const { password: _, ...userWithoutPassword } = updated;
  res.json({ user: userWithoutPassword });
};