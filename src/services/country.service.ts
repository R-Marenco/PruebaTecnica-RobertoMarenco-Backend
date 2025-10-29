import { PrismaClient } from "@prisma/client";
import { CountryCreate, PartialCountryUpdate } from "../types/country.types";
const prisma = new PrismaClient();

const countryService = {
  async getAllCountries(page: number, limit: number) {
    // Calculate the number of records to skip based on the current page and limit
    const skip = (page - 1) * limit;

    // Fetch countries and total count in parallel
    const [countries, totalCount] = await Promise.all([
      prisma.country.findMany({
        skip,
        take: limit,
      }),
      prisma.country.count()
    ]);

    return {
      countries,
      metadata: {
        totalCount,
        limit,
        currentPage: page,
        pages: Math.ceil(totalCount / limit),
      }
    }
  },
  async createCountry(countryData: CountryCreate) {
    try {
      // Check if country with the same code already exists
      const existingCountry = await prisma.country.findUnique({
        where: { code: countryData.code }
      });

      // If it exists, return an error
      if (existingCountry) {
        return { data: null, error: "Country with this code already exists", code: 400 };
      }

      // Create the new country
      const newCountry = await prisma.country.create({
        data: countryData
      });

      return { data: newCountry, error: null };
    } catch (error) {
      console.error("Error creating country:", error);
      return { data: null, error: "Internal server error" };
    }
  },

  async updateCountry(id: string, countryData: PartialCountryUpdate) {
    try {
      // Validate if country exists and if new code is unique
      const errors: string[] = [];

      // Perform checks in parallel
      const [existingCountryCode, country] = await prisma.$transaction([
        prisma.country.findUnique({ where: { code: countryData.code } }),
        prisma.country.findUnique({ where: { id: id } }),
      ]);


      if (!country) return { data: null, error: "Country not found", code: 404 };
      if (existingCountryCode) errors.push("Country with this code already exists");

      if (errors.length > 0) return { data: null, error: errors.join(", "), code: 400 };

      const updatedCountry = await prisma.country.update({
        where: { id: id },
        data: {
          name: countryData.name,
          code: countryData.code
        }
      });

      return { data: updatedCountry, error: null };
    } catch (error) {
      console.error("Error updating country:", error);
      return { data: null, error: "Internal server error" };
    }
  },
  
  async deleteCountry(id: string) {
    try {
      // Verify country exists
      const findCountry = await prisma.country.findUnique({ where: { id: id } });
      if (!findCountry) {
        return { data: null, error: "Country not found", code: 404 };
      }

      const deletedCountry = await prisma.country.delete({ where: { id: id } });
      return { data: deletedCountry, error: null };
    } catch (error) {
      console.error("Error deleting country:", error);
      return { data: null, error: "Internal server error" };
    }
  }
};

export default countryService;