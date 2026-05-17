import { Request, Response } from "express";

const { PrismaClient } = require("@prisma/client");
const globalForPrisma = global as any;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

exports.getAllUser = async (req: Request, res: Response) => {
  try {
    const AllUser = await prisma.user.findMany();
    res.json(AllUser);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.getUserByID = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid id" });
    }
    const User = await prisma.user.findUnique({
      where: { id },
      include: { citizen: true },
    });
    if (!User) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(User);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.deleteUserById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid id" });
    }
    const deleteUserById = await prisma.user.delete({
      where: { id: id },
    });
    res.json({
      message: "Blog deleted successfully",
      delete: deleteUserById,
    });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};
exports.updateUserByAdmin = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid id" });
    }
    const { username, email, password } = req.body;
    const updateCitizen = await prisma.user.update({
      where: { id: id },
      data: { username, email, password },
    });
    res.json(updateCitizen);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};
exports.updateUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid id" });
    }
    const { role } = req.body;
    const updateCitizen = await prisma.user.update({
      where: { id: id },
      data: { role },
    });
    res.json(updateCitizen);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};
