import { Request, Response } from 'express';
import { Body, JsonController, Post, Req, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import RoleMiddleware from '@/middlewares/role.middleware';
import { RatingCreationRequest } from '@/requests/rating-create.request';
import { ViolationService } from '@/services/violation.service';

@Service()
@UseBefore(AuthMiddleware)
@JsonController('/violation')
export class ViolationController {
  @Inject()
  private violationService: ViolationService;

  @Post('/report')
  @UseBefore(RoleMiddleware(['Buyer']))
  async report(@Body() body: RatingCreationRequest, @Req() req: Request, @Res() res: Response) {
    const result = await this.violationService.reportUser(req.user.sub, body.postId, body.reportedUserId, body.reason);
    return res.status(200).json({
      message: 'Report created successfully',
      result: result,
    });
  }
}
