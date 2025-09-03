import { AdminController } from './admin.controller';
import { AuthController } from './auth.controller';
import { CategoryController } from './category.controller';
import { ChatController } from './chat.controller';
import { PostController } from './post.controller';
import { RatingController } from './rating.controller';
import { RequestController } from './request.controller';
import { UserController } from './user.controller';
import { ViolationController } from './violation.controller';

const api = [
  AdminController,
  AuthController,
  PostController,
  UserController,
  ChatController,
  ViolationController,
  CategoryController,
  RequestController,
  RatingController,
];

export default [...api];
