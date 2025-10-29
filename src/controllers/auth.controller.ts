import { Request, Response } from "express";
import authService from "../services/auth.service";
import { AuthPayload } from "../types/auth.types";

const authController = {
  async login (req: Request<{}, {}, AuthPayload>, res: Response) {
    try {
      const { email, password } = req.body;
      const token = await authService.login(email, password);

      if (!token) {
        return res.status(401).json({ data: null, message: "Invalid credentials" });
      }

      res.status(200).json({ data: {token: token}, message: "Login successful" });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ data: null, message: "Internal server error" });
    }
  },
};

export default authController;