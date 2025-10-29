import { Router } from "express";
import userRoutes from "./user.routes";
import authRoutes from "./auth.routes";
import countryRoutes from "./country.routes";

const router = Router();

router.use("/usuarios", userRoutes);
router.use("/paises", countryRoutes);
router.use("/auth", authRoutes);

export default router;
