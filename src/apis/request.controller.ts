import { Request, Response } from 'express';
import { Body, Get, JsonController, Post, Req, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import RoleMiddleware from '@/middlewares/role.middleware';
import { RequestService } from '@/services/request.service';

import { UserRequestRequest } from '../requests/user-request.request';

@Service()
@UseBefore(AuthMiddleware)
@JsonController('/requests')
export class RequestController {
  @Inject()
  private requestService: RequestService;

  @Post('/request')
  @UseBefore(RoleMiddleware(['Seller', 'Buyer']))
  async requestFromUser(@Body() body: UserRequestRequest, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.requestService.userRequest(req.user.sub, body.requestTypeId, body.requestDescription);
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Get('/all-request-types')
  async getAllRequestTypes(@Res() res: Response) {
    try {
      const result = await this.requestService.getAllCurrentRequestTypes();
      return res.status(200).json({
        message: 'Extract request types successful',
        result,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Get('/submitted-requests')
  @UseBefore(RoleMiddleware(['Seller', 'Buyer']))
  async getUserSubmittedRequests(@Req() req: Request, @Res() res: Response) {
    try {
      const results = await this.requestService.getUserSubmittedRequests(req.user.sub);
      return res.status(200).json({
        message: 'Extract submitted requests successful',
        result: results,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
}
