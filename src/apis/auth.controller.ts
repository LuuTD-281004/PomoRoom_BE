import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Body, JsonController, Post, Req, Res } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import LoggerMixing from '@/common/base/logger-mixing';
import { pusher } from '@/config';

import { AuthService } from '../services/auth.service';
import { GoogleAuthRequest } from '../requests/auth.request';
import { PusherAuthRequest } from '../requests/pusher.request';

@JsonController('/auth')
@Service()
export class AuthController extends LoggerMixing {
  @Inject()
  private authService: AuthService;

  @Post('/pusher')
  async pusherAuthentication(@Body() body: PusherAuthRequest, @Req() req: Request, @Res() res: Response) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Unauthorized: No token provided' });
      return;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Authentication token required' });
    }
    try {
      jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

      const auth = pusher.authenticate(body.socket_id, body.channel_name);
      return res.status(200).json(auth);
    } catch (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
  }

  @Post('/google/callback')
  async googleCallback(@Body() body: GoogleAuthRequest, @Res() res: Response) {
    try {
      const authResult = await this.authService.authenticateUser(body.code);
      return res.status(200).json({
        message: 'Login successful',
        authResult,
      });
    } catch (error) {
      console.error('Google OAuth error:', error);
      return res.status(400).json({ message: 'Authentication failed' });
    }
  }
}
