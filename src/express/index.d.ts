declare namespace Express {
  export interface Request {
    user?: {
      sub: string;
      name: string;
      email: string;
      googleId: string;
      roleName: string;
      iss: string;
      jti: string;
    };
  }
}
