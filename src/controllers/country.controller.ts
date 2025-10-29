import { Request, Response } from "express";
import countryService from "../services/country.service";
import { PaginationParams } from "../types/pagination.types";
import { CountryCreate, PartialCountryUpdate } from "../types/country.types";

const countryController = {
  async getAllCountries (req: Request<{}, {}, {}, PaginationParams>, res: Response) {
    try {
      const { page = 1, limit = 10 } = req.query;
      const { countries, metadata } = await countryService.getAllCountries(Number(page), Number(limit));
      res.status(200).json({ data: countries, message: "Countries retrieved successfully", metadata });
    } catch (error) {
      console.error("Error fetching countries:", error);
      res.status(500).json({ data: null, message: "Internal server error" });
    }
  },
  async createCountry (req: Request<{}, {}, CountryCreate>, res: Response) {
    try {
      const countryData = req.body;
      const { data: newCountry, error } = await countryService.createCountry(countryData);

      if (error) {
        return res.status(400).json({ data: null, message: error });
      }

      res.status(201).json({ data: newCountry });
    } catch (error) {
      console.error("Error creating country:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
  async updateCountry (req: Request<{ id: string }, {}, PartialCountryUpdate>, res: Response) {
    try {
      const { id } = req.params;
      const countryData = req.body;
      const { data: updatedCountry, error } = await countryService.updateCountry(id ,countryData);

      if (error) {
        return res.status(400).json({ data: null, message: error });
      }

      res.status(200).json({ data: updatedCountry });
    } catch (error) {
      console.error("Error updating country:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
  async deleteCountry (req: Request<{ id: string }, {}, {}>, res: Response) {
    try {
      const { id } = req.params;
      const { data: deletedCountry, error } = await countryService.deleteCountry(id);

      if (error) {
        return res.status(400).json({ data: null, message: error });
      }

      res.status(200).json({ data: deletedCountry });
    } catch (error) {
      console.error("Error updating country:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
};

export default countryController;