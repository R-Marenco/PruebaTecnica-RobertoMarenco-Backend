import { Prisma, PrismaClient } from "@prisma/client";
import { generateSalt, hashPassword } from "../helpers/generatePassword";

const prisma = new PrismaClient();

const userService = {
  async getAllUsers(page: number, limit: number) {
    const skip = (page - 1) * limit;

    // Fetch users and total count in parallel
    const [users, totalCount] = await prisma.$transaction([
      prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          country: {
            select: {
              code: true,
              name: true,
            }
          }
        }
      }),
      prisma.user.count()
    ]);

    return {
      users,
      metadata: {
        totalCount,
        limit,
        currentPage: page,
        pages: Math.ceil(totalCount / limit),
      }
    }
  },

  async getUserById(userId: string) {
    // Fetch user by ID
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        country: {
          select: {
            code: true,
            name: true,
          }
        }
      }
    });
  },

  async createUser(userData: { email: string; name: string; username: string; password: string; countryCode: string; }) {
    try {
      // Validate uniqueness of email and username, and existence of country
      const errors: string[] = [];

      // Perform all checks in parallel
      const [existingEmail, existingUsername, country] = await prisma.$transaction([
        prisma.user.findUnique({ where: { email: userData.email } }),
        prisma.user.findUnique({ where: { username: userData.username } }),
        prisma.country.findUnique({ where: { code: userData.countryCode } }),
      ]);

      if (existingEmail) errors.push("Email already in use");
      if (existingUsername) errors.push("Username already in use");
      if (!country) errors.push("Country not found");

      if (errors.length > 0) return { data: null, error: errors.join(", "), code: 400 };
      
      // Hash password
      const salt = generateSalt();
      const hashedPassword = hashPassword(userData.password, salt);

      const newUser = await prisma.user.create({
        select: {
          id: true,
          email: true,
          name: true,
          username: true,
          country: {
            select: {
              code: true,
              name: true,
            }
          }
        },
        data: {
          email: userData.email,
          name: userData.name,
          username: userData.username,
          password: hashedPassword,
          salt: salt,
          country: {
            connect: { id: country.id }
          }
        }
      });

        return { data: newUser, error: null };
    } catch (error) {      
      console.error("Error creating user:", error);
      return { data: null, error: "Error creating user" };
    }
  },

  async updateUser(userId: string, userData: Partial<{ email: string; name: string; username: string; password: string; countryCode: string; }>) {
    try {
      // Fetch existing user
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return { data: null, error: "User not found", code: 404 };

      // Validate uniqueness of email and username, and existence of country
      const errors: string[] = [];

      const [existingEmail, existingUsername, country] = await prisma.$transaction([
        prisma.user.findUnique({ where: { email: userData.email } }),
        prisma.user.findUnique({ where: { username: userData.username } }),
        userData.countryCode ? prisma.country.findUnique({ where: { code: userData.countryCode } }) : Promise.resolve(null),
      ]);

      if (existingEmail && existingEmail.id !== userId) errors.push("Email already in use");
      if (existingUsername && existingUsername.id !== userId) errors.push("Username already in use");
      if (userData.countryCode && !country) errors.push("Country not found");
      
      if (errors.length > 0) return { data: null, error: errors.join(", "), code: 400 };

      const updatedUser = await prisma.user.update({
        select: {
          id: true,
          email: true,
          name: true,
          username: true,
          country: {
            select: {
              code: true,
              name: true,
            }
          }
        },
        where: { id: userId },
        data: {
          username: userData.username,
          email: userData.email,
          name: userData.name,
          password: userData.password ? hashPassword(userData.password, user.salt) : undefined,
          country: country ? { connect: { id: country.id } } : undefined,
        },
      });

      return { data: updatedUser, error: null };
    } catch (error) {
      console.error("Error updating user:", error);
      return { data: null, error: "Error updating user" };
    }
  },

  async deleteUser(userId: string) {
    // Verify user exists
    const findUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!findUser) {
      return { data: null, error: "User not found", code: 404 };
    }

    const deletedUser = await prisma.user.delete({
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        country: {
          select: {
            code: true,
            name: true,
          }
        }
      },
      where: { id: userId }
    });

    return { data: deletedUser, error: null };
  }
};

export default userService;