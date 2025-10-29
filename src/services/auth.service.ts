import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../helpers/generatePassword";
import jwt, { SignOptions } from "jsonwebtoken";

const prisma = new PrismaClient();
const authService = {
  async login (email: string, password: string) {
    // Verifies if user with given email exists
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return null;
    }

    // Verifies if password is correct against stored hash
    const hashedInputPassword = hashPassword(password, user.salt);
    const isPasswordValid = hashedInputPassword === user?.password;
    if (!isPasswordValid) {
      return null;
    }

    // Generates JWT token
    const secret = process.env.JWT_SECRET || 'default_secret';
    const expiresIn = (process.env.JWT_EXPIRES_IN || '1h') as `${number}${'s' | 'm' | 'h' | 'd'}`;
    const options: SignOptions = { expiresIn };

    const token = jwt.sign(
      { userId: user.id, username: user.username },
      secret,
      options
    );

    // Stores token in database
    await prisma.token.create({
      data: {
        token,
        userId: user.id,
      },
    });

    return {
      token,
    };
  }
};

export default authService;