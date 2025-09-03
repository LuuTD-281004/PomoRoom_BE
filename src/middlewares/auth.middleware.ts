// middlewares/AuthMiddleware.ts
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { JwtConfig } from '@/config';

const publicRoutes = [
  /^\/api\/posts\/get-posts-by-status\/.*/,
  /^\/api\/category\/all-categories$/,
  /^\/api\/posts\/all-comments\/.*/,

];

const AuthMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  if (publicRoutes.some(route => route.test(req.path))) {
    return next(); // Skip authentication for public routes
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized: No token provided' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JwtConfig.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    req.user = decoded as any;
    next();
  } catch (err: any) {
    console.error('[JWT ERROR]', err.name, '-', err.message);
    res.status(401).json({ message: 'Unauthorized: Invalid token' });
  }
};

export default AuthMiddleware;
