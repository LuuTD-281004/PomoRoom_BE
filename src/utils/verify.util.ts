import axios from 'axios';

import { GoogleConfig, Oauth2Client } from '@/config';
import { UserEntity } from '@/entities/user.entity';

import { JWTUtil } from './jwt.util';

type ReturnUserWithTokensParams = {
  user: UserEntity;
  message: string;
};

export async function verifyGoogleToken(token: string) {
  const ticket = await Oauth2Client.verifyIdToken({
    idToken: token,
    audience: GoogleConfig.GOOGLE_CLIENT_ID, // Specify the CLIENT_ID of the app that accesses the backend
  });
  return ticket.getPayload();
}

export async function fetchGoogleUserInfo(token: string) {
  const response = await axios.get(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${token}`);
  if (!response) {
    throw new Error('Failed to fetch user info from Google');
  }
  return response.data;
}

export const returnUserWithTokens = async ({ user, message }: ReturnUserWithTokensParams) => {
  // Generate tokens and CSRF token
  const { accessToken, refreshToken } = await JWTUtil.generateTokens(user);
  console.log({
    message,
    cookies: {
      accessToken: accessToken,
      refreshToken: refreshToken,
    },
  });

  return {
    message,
    cookies: {
      accessToken: accessToken,
      refreshToken: refreshToken,
    },
  };
};
