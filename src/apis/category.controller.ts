import { Response } from 'express';
import { Get, JsonController, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import { CategoryService } from '@/services/category.service';

@Service()
@UseBefore(AuthMiddleware)
@JsonController('/category')
export class CategoryController {
  @Inject()
  private categoryService: CategoryService;

  @Get('/all-categories')
  async getAllCategories(@Res() res: Response) {
    try {
      const result = await this.categoryService.getAllCategories();
      return res.status(200).json({
        message: 'Extract users successful',
        result,
      });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
}
