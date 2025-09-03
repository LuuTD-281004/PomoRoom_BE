import { Request, Response } from 'express';
import { Body, Delete, Get, JsonController, Param, Post, Put, Req, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import RoleMiddleware from '@/middlewares/role.middleware';
import { CategoryService } from '@/services/category.service';
import { PostService } from '@/services/post.service';
import { RequestService } from '@/services/request.service';
import { UserService } from '@/services/user.service';
import { ViolationService } from '@/services/violation.service';

import { CategoryRequest } from '../requests/category.request';
import { UserRoleRequest } from '../requests/user-role.request';
import { UserStatusRequest } from '../requests/user-status-change.request';

@Service()
@UseBefore(AuthMiddleware)
@JsonController('/admin')
export class AdminController {
  @Inject()
  private userService: UserService;
  @Inject()
  private categoryService: CategoryService;
  @Inject()
  private postService: PostService;
  @Inject()
  private violationService: ViolationService;
  @Inject()
  private requestService: RequestService;

  @Put('/users/ban-user')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async banUser(@Body() body: UserStatusRequest, @Req() req: Request, @Res() res: Response) {
    return this.userService.banUser(body.userId);
  }

  @Put('/users/unban-user')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async unbanUser(@Body() body: UserStatusRequest, @Req() req: Request, @Res() res: Response) {
    return this.userService.unbanUser(body.userId);
  }

  @Put('/users/assign-role')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async assignRole(@Body() body: UserRoleRequest, @Req() req: Request, @Res() res: Response) {
    const result = await this.userService.assignRoleToUser(body.userId, body.roleName);
    return res.status(200).json({
      message: `Assign role ${body.roleName} to user successful`,
      result,
    });
  }

  @Put('/users/unassign-role')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async unassignRole(@Body() body: UserRoleRequest, @Req() req: Request, @Res() res: Response) {
    const result = await this.userService.unassignRoleToUser(body.userId, body.roleName);
    return res.status(200).json({
      message: `Unassign role ${body.roleName} to user successful`,
      result,
    });
  }

  @Post('/categories/create')
  @UseBefore(RoleMiddleware(['Admin']))
  async createCategory(@Body() body: CategoryRequest, @Res() res: Response) {
    try {
      const { name } = body;
      const category = await this.categoryService.createCategory(name);
      return res.status(201).json(category);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Get('/categories/:id')
  async getCategoryById(@Param('id') id: string, @Res() res: Response) {
    try {
      const category = await this.categoryService.getCategoryById(id);
      if (!category) {
        return res.status(404).json({ message: `Category with ID ${id} not found` });
      }
      return res.status(200).json(category);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Get('/all-posts')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async getPosts(@Res() res: Response) {
    try {
      const posts = await this.postService.getAllPosts();
      return res.status(200).json({
        message: 'All posts listed',
        result: posts,
      });
    } catch (error) {
      console.error('Error in getPosts:', error);
      res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
  }

  @Get('/all-reports')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async getAllReports(@Res() res: Response) {
    const result = await this.violationService.getAllReports();
    return res.status(200).json({
      message: 'All reports successfully',
      result: result,
    });
  }

  @Get('/all-requests')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async getAllRequests(@Res() res: Response) {
    const result = await this.requestService.getAllRequests();
    return res.status(200).json({
      message: 'All reports successfully',
      result: result,
    });
  }

  @Put('/requests/approve/:id')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async approveRequest(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.requestService.approveRequest(id);
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Put('/requests/reject/:id')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async rejectRequest(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.requestService.rejectRequest(id);
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Put('/reports/approve/:id')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async approveReport(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.violationService.approveReport(id);
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  @Put('/reports/reject/:id')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async rejectReport(@Param('id') id: string, @Res() res: Response) {
    try {
      const result = await this.violationService.rejectReport(id);
      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
}
