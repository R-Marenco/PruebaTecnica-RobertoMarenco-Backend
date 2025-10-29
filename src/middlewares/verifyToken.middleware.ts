import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { NextFunction, Response } from 'express';

const prisma = new PrismaClient();

const verifyToken = () => {
  return async (req: any, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    try {
      // Check if token exists in DB (to support token revocation)
      const storedToken = await prisma.token.findUnique({ where: { token } });
      if (!storedToken) {
        return res.status(401).json({ data:null, message: 'Unauthorized access' });
      }

      // Verify JWT and decode payload
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');      
      req.user = decoded;

      return next();
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        return res.status(401).json({ data:null, message: 'Token expired' });
      }

      if (err instanceof jwt.JsonWebTokenError) {
        return res.status(401).json({ message: 'Invalid token' });
      }

      console.log('Token verification error:', err);
      return res.status(500).json({ data:null, message: 'Internal server error' });
    }
  };
};

export default verifyToken;