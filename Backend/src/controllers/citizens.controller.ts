import { Request, Response } from "express";
const multer = require("multer");
const path = require("path");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const storage = multer.diskStorage({
  destination: (_: Request, __: any, cb: any) => {
    cb(null, "./uploads");
  },
  filename: (req: any, file: any, cb: any) => {
    const citizenId = req.params.id;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `citizen_${citizenId}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_: any, file: any, cb: any) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Format non supporté. Utilisez JPEG, PNG ou WebP."));
    }
  },
});

const { PrismaClient } = require("@prisma/client");
const globalForPrisma = global as any;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

exports.createCitizen = async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, userId } = req.body;
    const newCitizen = await prisma.citizen.create({
      data: { nom, prenom, email, user: { connect: { id: userId } } },
    });
    res.json({ message: "Citizen created!", citizen: newCitizen });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.getAllcitizen = async (req: Request, res: Response) => {
  try {
    const allCitizens = await prisma.citizen.findMany();
    res.json(allCitizens);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.getCitizenByID = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const citizen = await prisma.citizen.findUnique({ where: { id } });
    if (!citizen) return res.status(404).json({ message: "Citizen not found" });
    res.json(citizen);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.deleteCitizenById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await prisma.citizen.delete({ where: { id } });
    res.json({ message: "Citizen deleted successfully", delete: deleted });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.updateCitizen = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      nom, prenom, email, phone, address,
      cin, photo, birthDate, birthPlace, metier,
    } = req.body;

    const updated = await prisma.citizen.update({
      where: { id },
      data: {
        nom, prenom, email, phone, address,
        cin, photo, birthPlace, metier,
        birthDate: birthDate ? new Date(birthDate) : null,
      },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.getDemandeByIdCitizen = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const citizen = await prisma.citizen.findUnique({ where: { id } });
    if (!citizen) return res.status(404).json({ message: "Citizen not found" });

    const demandes = await prisma.demande.findMany({
      where: { citizenId: citizen.id },
    });
    res.json(demandes);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
};

exports.uploadPhoto = async (req: Request, res: Response) => {
  try {
    const file = (req as any).file;
    const { id } = req.params;

    if (!file) {
      return res.status(400).json({ message: "Aucun fichier reçu." });
    }

    const photoUrl = `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;

    await prisma.citizen.update({
      where: { id },
      data: { photo: photoUrl },
    });

    res.json({ path: photoUrl });
  } catch (error) {
    return res.status(500).json({ message: "Upload failed" });
  }
};

exports.upload = upload;