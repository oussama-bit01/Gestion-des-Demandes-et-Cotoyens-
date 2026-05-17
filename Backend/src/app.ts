import express from "express";
import { errorMiddlewares } from "./middlewares/errors";

const app = express();
app.use(express.static('public'));

const citizenRoutes = require("../src/routes/citizens.routes");
const demandeRoutes = require("../src/routes/demandes.routes");
const authRoutes = require("../src/routes/auth.routes");
const userRouter = require("../src/routes/users.routes");
const notificationRouter = require("../src/routes/notifications.routes");

app.use(express.json());
app.use("/uploads", express.static("uploads"));
const cors = require("cors");
app.use(cors());


app.get("/", (req, res) => {
  res.json({ message: "API is running 🚀" });
});
app.use("/citizens", citizenRoutes);
app.use("/demandes", demandeRoutes);
app.use("/auth", authRoutes);
app.use("/users", userRouter);
app.use("/notifications", notificationRouter);

app.use(errorMiddlewares);
export default app;
