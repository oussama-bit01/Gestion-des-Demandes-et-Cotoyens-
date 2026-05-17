import { Request, Response } from "express";

const { PrismaClient } = require("@prisma/client");
const globalForPrisma = global as any;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

exports.createDemande = async (req: Request, res: Response) => {
  try {
    const { titre, description, citizenId } = req.body;
    const NewDemande = await prisma.demande.create({
      data: {
        titre,
        description,
        statustype: "Encours",
        citizen: { connect: { id: citizenId } },
      },
    });
    
    const admins = await prisma.user.findMany({ where: { role: "admin" } });
    await Promise.all(
      admins.map((admin: any) =>
        prisma.notification.create({
          data: {
            message: `Nouvelle demande: "${titre}"`,
            user: { connect: { id: admin.id } },
          },
        })
      )
    );

    res.json(NewDemande);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};

exports.getAllDemandes = async (req: Request, res: Response) => {
  try {
    const AllDemandes = await prisma.demande.findMany();
    res.json(AllDemandes);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};

exports.getDemandesById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      return res.status(400).json({ message: "Invalid id" });
    }
    const Demande = await prisma.demande.findUnique({ where: { id } });
    res.json(Demande);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};

exports.updateStatusBydemande = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (!id) return res.status(404).json({ message: "Demande not found" });

    const { statustype } = req.body;
    const updateStatus = await prisma.demande.update({
      where: { id },
      data: { statustype },
      include: { citizen: { include: { user: true } } },
    });

    
    const citizenUserId = updateStatus.citizen.user.id;
    await prisma.notification.create({
      data: {
        message: `Votre demande "${updateStatus.titre}" est maintenant: ${statustype}`,
        user: { connect: { id: citizenUserId } },
      },
    });

    res.json(updateStatus);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};

exports.deleteDemande = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    if (!id) return res.status(400).json({ message: "Demande not found" });
    const deleteDemande = await prisma.demande.delete({ where: { id } });
    res.json(deleteDemande);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};