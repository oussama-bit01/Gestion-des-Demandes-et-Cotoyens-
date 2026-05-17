import { Request, Response } from "express";

const { PrismaClient } = require("@prisma/client");
const globalForPrisma = global as any;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

exports.createNotification = async (req: Request, res: Response) => {
  try {
    const { message, userId } = req.body;
    const NewNotification = await prisma.notification.create({
      data: {
        message,
        user: { connect: { id: userId } },
      },
    });
    res.json(NewNotification);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};
exports.getNotificationsByUser = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const idUser = await prisma.user.findUnique({
      where: { id: id },
    });
    if (!idUser) {
      return res.status(404).json({ message: "Citizen not found" });
    }
    const NotificationsByUser = await prisma.notification.findMany({
      where: { userId: idUser.id },
    });
    res.json(NotificationsByUser);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};
exports.markAsRead = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid id" });
    }
    const { isRead } = req.body;
    const markAsRead = await prisma.notification.update({
      where: { id: id },
      data: {
        isRead :true,
      },
    });
    res.json(markAsRead);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};
