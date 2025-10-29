import { Router } from "express";
import verifyToken from "../middlewares/verifyToken.middleware";
import countryController from "../controllers/country.controller";

const router = Router();

router.get("/", verifyToken(), countryController.getAllCountries);
router.post("/", verifyToken(), countryController.createCountry);
router.put("/:id", verifyToken(), countryController.updateCountry);
router.delete("/:id", verifyToken(), countryController.deleteCountry);


export default router;