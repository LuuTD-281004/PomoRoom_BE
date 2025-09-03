export interface GoogleAuthResponse {
  message: string;
  cookies: {
    accessToken: string;
    refreshToken: string;
  };
}
