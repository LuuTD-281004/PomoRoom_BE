import { config } from 'dotenv';
import { OAuth2Client } from 'google-auth-library';
import path from 'path';
import Pusher from 'pusher';

config({ path: '.env' });

export const __ROOT_DIR__ = path.resolve(__dirname, '..', '..');

export const DatabaseConfig = {
  DB_HOST: process.env.DB_HOST,
  DB_PORT: parseInt(process.env.DB_PORT || '3306'),
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_DATABASE: process.env.DB_DATABASE,
  DB_LOGGING: process.env.DB_LOGGING === 'true',
};

export const EnvironmentConfig = {
  NODE_ENV: process.env.NODE_ENV,
  PORT: parseInt(process.env.PORT ?? '7749'),
  CORS_ORIGIN_CLIENT: process.env.CORS_ORIGIN_CLIENT,
  CORS_ORIGIN_ADMIN: process.env.CORS_ORIGIN_ADMIN,
  CORS_CREDENTIALS: process.env.CORS_CREDENTIALS === 'true',
  API_PREFIX: process.env.API_PREFIX ?? '/api',
};

export const LogConfig = {
  LOG_FORMAT: process.env.LOG_FORMAT ?? 'dev',
  LOG_DIR: process.env.LOG_DIR ?? 'logs',
};

export const JwtConfig = {
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_EXPIRATION: process.env.JWT_REFRESH_EXPIRATION ?? '36500d',
  JWT_ACCESS_EXPIRATION: process.env.JWT_ACCESS_EXPIRATION ?? '15m',
  JWT_ISSUER: process.env.JWT_ISSUER ?? 'https://myfrens.io',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE ?? 'JWT_APIs',
};

export const GoogleConfig = {
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI,
  GOOGLE_PROJECT_ID: process.env.GOOGLE_PROJECT_ID,
};

export const Oauth2Client = new OAuth2Client(
  GoogleConfig.GOOGLE_CLIENT_ID,
  GoogleConfig.GOOGLE_CLIENT_SECRET,
  GoogleConfig.GOOGLE_REDIRECT_URI,
);

export const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true,
});
