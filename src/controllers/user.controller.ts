import { Request, Response } from "express";
import userService from "../services/user.service";
import { PaginationParams } from "../types/pagination.types";
import { PartialUserUpdate, UserCreate } from "../types/user.types";

const userController = {
  async getAllUsers (req: Request<{},{},{}, PaginationParams>, res: Response) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const { users, metadata } = await userService.getAllUsers(Number(page), Number(limit));
      res.status(200).json({ data: users, message: "Users retrieved successfully", metadata });
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ data: null, message: "Internal server error" });
    }
  },

  async getUserById (req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);
      if (!user) {
        return res.status(404).json({ data: null, message: "User not found" });
      }
      res.status(200).json({ data: user, message: "User retrieved successfully" });
    } catch (error) {
      console.error("Error fetching user by ID:", error);
      res.status(500).json({ data: null, message: "Internal server error" });
    }
  },

  async createUser (req: Request<{}, {}, UserCreate>, res: Response) {
    try {
      const userData = req.body;
      const { data: newUser, error } = await userService.createUser(userData);

      if (error) {
        return res.status(400).json({ data: null, message: error });
      }

      res.status(201).json({ data: newUser });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },

  async updateUser (req: Request<{ id: string }, {}, PartialUserUpdate>, res: Response) {
    try {
      const { id } = req.params;
      const userData = req.body;
      const { data: updatedUser, error, code } = await userService.updateUser(id, userData);

      if (error) {
        return res.status(code || 400).json({ data: null, message: error });
      }

      res.status(201).json({ data: updatedUser });
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },

  async deleteUser (req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const { data: deletedUser, error } = await userService.deleteUser(id);
      if (error) {
        return res.status(404).json({ data: null, message: error });
      }
      res.status(200).json({ data: deletedUser, message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
};

export default userController;