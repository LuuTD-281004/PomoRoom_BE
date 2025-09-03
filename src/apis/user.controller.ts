import { Response } from 'express';
import { Get, JsonController, Param, QueryParam, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import { UserService } from '@/services/user.service';

@Service()
@UseBefore(AuthMiddleware)
@JsonController('/users')
export class UserController {
  @Inject()
  private userService: UserService;

  @Get('/selected-user/:id')
  async getSelectedUser(@Param('id') id, @Res() res: Response) {
    const result = await this.userService.getUserById(id);
    return res.status(200).json({
      message: 'Extract request types successful',
      result,
    });
  }

  @Get('/search-users')
  async searchChatUsers(@Res() res: Response, @QueryParam('username') username?: string) {
    try {
      if (!username || username.trim().length === 0) {
        return res.status(400).json({
          message: 'Invalid search',
          result: null,
        });
      }
      const results = await this.userService.getUsersFilteredByName(username);
      return res.status(200).json({
        message: 'All users requested successful',
        result: results,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Get('/all-users')
  async getAllUsers(@Res() res: Response) {
    try {
      const results = await this.userService.getUsers();
      return res.status(200).json({
        message: 'All users requested successful',
        result: results,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
}
