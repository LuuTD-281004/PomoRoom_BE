// middlewares/RoleMiddleware.ts
import { NextFunction, Request, Response } from 'express';

const RoleMiddleware = (allowedRoles: string[]) => {
  return async function (req: Request, res: Response, next: NextFunction) {
    const user = req.user; // assumes user is already attached by previous middleware (e.g., auth middleware)

    if (!user || !user.roleName) {
      return res.status(401).json({ message: 'Unauthorized: No user or role' });
    }

    let userRoles: string[];
    try {
      userRoles = Array.isArray(user.roleName) ? user.roleName : JSON.parse(user.roleName);
    } catch {
      return res.status(400).json({ message: 'Invalid role format' });
    }

    const hasAccess = userRoles.some((role: string) => allowedRoles.includes(role));
    if (!hasAccess) {
      return res.status(403).json({ message: 'Forbidden: Role not allowed' });
    }

    next();
  };
};

export default RoleMiddleware;
