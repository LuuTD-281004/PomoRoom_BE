import { Request, Response } from 'express';
import { Body, Get, JsonController, Param, Post, Put, QueryParam, Req, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import RoleMiddleware from '@/middlewares/role.middleware';
import { RatingCreationRequest } from '@/requests/rating-create.request';
import { RatingService } from '@/services/rating.service';

@Service()
@UseBefore(AuthMiddleware)
@JsonController('/rating')
export class RatingController {
  @Inject()
  private ratingService: RatingService;

  @Post('/create-or-update-rating')
  @UseBefore(RoleMiddleware(['Buyer']))
  async createOrUpdateRating(@Body() body: RatingCreationRequest, @Req() req: Request, @Res() res: Response) {
    const result = await this.ratingService.ratingPost(req.user.sub, body.postId, body.star);
    return res.status(200).json({
      message: 'Rating created successfully',
      result: result,
    });
  }

  @Get('/get-rating/:postId')
  @UseBefore(RoleMiddleware(['Buyer']))
  async getRating(@Param('postId') postId, @Req() req: Request, @Res() res: Response) {
    const result = await this.ratingService.getRatingInPostByUser(req.user.sub, postId);
    return res.status(200).json({
      message: 'Rating get successfully',
      result: result,
    });
  }
}
