import { jwtVerify, SignJWT } from 'jose';
import { TextEncoder } from 'util';
import { v4 as uuidv4 } from 'uuid';

import { JwtConfig } from '@/config';
import { UserEntity } from '@/entities/user.entity';

export const issuerKey = 'platform';

export class JWTUtil {
  static getExpiryInSeconds(expiry: string): number {
    const unit = expiry.slice(-1);
    const value = parseInt(expiry.slice(0, -1), 10);
    switch (unit) {
      case 's':
        return value; // seconds
      case 'm':
        return value * 60; // minutes
      case 'h':
        return value * 60 * 60; // hours
      case 'd':
        return value * 60 * 60 * 24; // days
      default:
        throw new Error(`Invalid expiry format: ${expiry}`);
    }
  }

  static async generateTokens(user: UserEntity) {
    const accessToken = await this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);
    return { accessToken, refreshToken };
  }

  static async generateAccessToken(user: UserEntity): Promise<string> {
    const JWT_ACCESS_EXPIRATION = JwtConfig.JWT_ACCESS_EXPIRATION || '15m';
    const accessTokenExpiryInSeconds = this.getExpiryInSeconds(JWT_ACCESS_EXPIRATION);
    let userRoleNamesArray = ['Buyer'];
    try {
      userRoleNamesArray = user.userRoles.map(userRole => userRole.role.name);
    } catch (error) {
      console.error('Error processing user roles:', error);
      userRoleNamesArray = ['Buyer']; // Default to "Buyer" if registration
    }
    const userRoleNames = JSON.stringify(userRoleNamesArray);
    const jwtClaims = {
      sub: user.id,
      name: user.username,
      email: user.email,
      googleId: user.googleId,
      roleName: userRoleNames,
      iss: issuerKey,
      jti: uuidv4(),
    };
    const APP_TOKEN_SECRET = JwtConfig.JWT_SECRET || 'secret';
    const nowUnix = Math.floor(new Date().getTime() / 1000);
    return new SignJWT(jwtClaims)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(nowUnix)
      .setExpirationTime(nowUnix + accessTokenExpiryInSeconds)
      .sign(new TextEncoder().encode(APP_TOKEN_SECRET));
  }

  static async generateRefreshToken(user: UserEntity): Promise<string> {
    let userRoleNamesArray = ['Buyer'];
    try {
      userRoleNamesArray = user.userRoles.map(userRole => userRole.role.name);
    } catch (error) {
      console.error('Error processing user roles:', error);
      userRoleNamesArray = ['Buyer']; // Default to "Buyer" if registration
    }
    const userRoleNames = JSON.stringify(userRoleNamesArray);
    const jwtClaims = {
      sub: user.id.toString(),
      name: user.username,
      email: user.email,
      googleId: user.googleId,
      roleName: userRoleNames,
      iss: issuerKey,
      jti: uuidv4(),
    };
    const APP_TOKEN_SECRET = JwtConfig.JWT_SECRET || 'secret';
    const JWT_REFRESH_EXPIRY = JwtConfig.JWT_REFRESH_EXPIRATION || '36500d';
    const refreshTokenExpiryInSeconds = this.getExpiryInSeconds(JWT_REFRESH_EXPIRY);
    const nowUnix = Math.floor(new Date().getTime() / 1000);
    return new SignJWT(jwtClaims)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt(nowUnix)
      .setExpirationTime(nowUnix + refreshTokenExpiryInSeconds)
      .sign(new TextEncoder().encode(APP_TOKEN_SECRET));
  }

  static async decodeAccessToken(accessToken: string): Promise<any> {
    try {
      const APP_TOKEN_SECRET = JwtConfig.JWT_SECRET || 'secret';
      const { payload, protectedHeader } = await jwtVerify(accessToken, new TextEncoder().encode(APP_TOKEN_SECRET), {
        issuer: issuerKey, // Kiểm tra issuer
      });

      return payload;
    } catch (error) {
      console.error('Error decoding access token:', error);
      return null; // Hoặc throw error tùy theo cách bạn muốn xử lý
    }
  }
}
