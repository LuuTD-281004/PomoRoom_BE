import { Request, Response } from 'express';
import { get } from 'http';
import { Body, Get, JsonController, Param, Post, Put, QueryParam, Req, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import RoleMiddleware from '@/middlewares/role.middleware';
import { CommentCreationRequest } from '@/requests/comment-create.request';

import { CreatePostRequest, SearchPostsParams } from '../requests/post.request';
import { PostService } from '../services/post.service';

@JsonController('/posts')
@UseBefore(AuthMiddleware)
@Service()
export class PostController {
  @Inject()
  private postService: PostService;

  @Post('/create-post')
  @UseBefore(RoleMiddleware(['Seller']))
  async createPost(
    @Body() createPostRequest: CreatePostRequest,
    @Res() res: Response,
    @Req() req: Request,
  ): Promise<Response> {
    try {
      const createdPost = await this.postService.createPost(createPostRequest, req.user.sub);
      return res.status(200).json({
        message: 'Post created successfully',
        post: createdPost,
      });
    } catch (error: any) {
      console.error('Error creating post:', error);
      return res.status(500).json({
        message: 'Failed to create post',
        error: error.message,
      });
    }
  }

  @Get('/get-posts-by-user')
  async getPostByUser(@Req() req: Request, @Res() res: Response) {
    try {
      const posts = await this.postService.getPostByUser(req.user.sub);
      if (!posts) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json({
        message: 'User posts',
        result: posts,
      });
    } catch (error) {
      console.error('Error in getPost:', error); // Log lỗi
      return res.status(500).json({ message: 'Something went wrong', error: error.message }); // phản hồi lỗi
    }
  }

  @Get('/get-posts-by-status/:status')
  async getPostByStatus(
    @Param('status') status: number,
    @Res() res: Response,
    @QueryParam('search') search?: string,
    @QueryParam('categoryIds') categoryIdsRaw?: string,
  ) {
    try {
      const categoryIds = categoryIdsRaw ? categoryIdsRaw.split(',') : [];

      const posts = await this.postService.getPostByStatus(status, search, categoryIds);
      if (!posts) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json({
        message: 'posts by status',
        result: posts,
      });
    } catch (error) {
      console.error('Error in getPost:', error);
      return res.status(500).json({ message: 'Something went wrong', error: error.message });
    }
  }

  @Get('/get-post-by-id/:id')
  async getPostById(@Param('id') id: string, @Res() res: Response) {
    try {
      const post = await this.postService.getPostById(id);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json(post);
    } catch (error) {
      console.error('Error in getPost:', error); // Log lỗi
      return res.status(500).json({ message: 'Something went wrong', error: error.message }); // phản hồi lỗi
    }
  }

  @Put('/confirm-post/:id')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async confirmPost(@Param('id') id: string, @Res() res: Response) {
    try {
      const post = await this.postService.confirmPostById(id);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json(post);
    } catch (error) {
      console.error('Error in confirm post:', error); // Log lỗi
      return res.status(500).json({ message: 'Something went wrong', error: error.message }); // phản hồi lỗi
    }
  }

  @Put('/reject-post/:id')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async rejectPost(@Param('id') id: string, @Res() res: Response) {
    try {
      const post = await this.postService.rejectPostById(id);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json(post);
    } catch (error) {
      console.error('Error in confirm post:', error); // Log lỗi
      return res.status(500).json({ message: 'Something went wrong', error: error.message }); // phản hồi lỗi
    }
  }

  @Put('/hide-post/:id')
  @UseBefore(RoleMiddleware(['Admin', 'Moderator']))
  async hidePost(@Param('id') id: string, @Res() res: Response) {
    try {
      const post = await this.postService.hidePostById(id);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json(post);
    } catch (error) {
      console.error('Error in confirm post:', error); // Log lỗi
      return res.status(500).json({ message: 'Something went wrong', error: error.message }); // phản hồi lỗi
    }
  }

  @Put('/complete-post/:id')
  @UseBefore(RoleMiddleware(['Seller']))
  async complete(@Param('id') id: string, @Res() res: Response) {
    try {
      const post = await this.postService.completePostById(id);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json(post);
    } catch (error) {
      console.error('Error in confirm post:', error); // Log lỗi
      return res.status(500).json({ message: 'Something went wrong', error: error.message }); // phản hồi lỗi
    }
  }

  @Get('/get-post-by-title')
  async getPostByTitle(@QueryParam('title') title: string, @Res() res: Response) {
    try {
      const post = await this.postService.getPostByTitle(title);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }
      return res.status(200).json(post);
    } catch (error) {
      console.error('Error in getPost:', error); // Log lỗi
      return res.status(500).json({ message: 'Something went wrong', error: error.message }); // phản hồi lỗi
    }
  }

  @Get('/all-posts')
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

  @Post('/post-comment')
  async createComment(@Body() body: CommentCreationRequest, @Req() req: Request, @Res() res: Response) {
    const result = await this.postService.createComment(req.user.sub, body.postId, body.content);
    return res.status(200).json({
      message: 'Comment created successfully',
      result: result,
    });
  }

  @Get('/all-comments/:postId')
  async getCommentsOfPost(@Param('postId') postId: string, @Res() res: Response) {
    const result = await this.postService.getCommentsByPost(postId);
    return res.status(200).json({
      message: 'Comment get successfully',
      result: result,
    });
  }
}
