import { Service } from 'typedi';
import { getManager, getRepository, Like } from 'typeorm';

import { CategoryEntity } from '@/entities/category.entity';
import { CommentEntity } from '@/entities/comment.entity';
import { ImageEntity } from '@/entities/image.entity';
import { PostEntity } from '@/entities/post.entity';
import { PostCategoryEntity } from '@/entities/post_categories.entity';
import { UserEntity } from '@/entities/user.entity';
import { PostStatus } from '@/enum/post-status';
import { CreatePostRequest } from '@/requests/post.request';
import { PostResponse } from '@/responses/post.response';
import { CloudinaryUtil } from '@/utils/cloudinary.util';
import { userAuthentication } from '@/utils/user.util';

@Service()
export class PostService {
  async createPost(createPostRequest: CreatePostRequest, userId: string) {
    try {
      const { title, description, price, campus, type, images, categories } = createPostRequest;
      const seller = await UserEntity.findOne({ where: { id: userId } });
      if (!seller) {
        throw new Error(`Seller with ID "${userId}" not found`);
      }

      return await getManager().transaction(async transactionalEntityManager => {
        const newPost = new PostEntity();
        newPost.title = title;
        newPost.description = description;
        newPost.price = price;
        newPost.user = seller;
        newPost.campus = campus;
        newPost.status = PostStatus.Created;
        newPost.type = type;
        const savedPost = await transactionalEntityManager.save(newPost);

        categories.forEach(async categoryId => {
          const category = await CategoryEntity.findOne({ where: { id: categoryId } });
          const postCategories = new PostCategoryEntity();
          postCategories.post = savedPost;
          postCategories.category = category;
          await transactionalEntityManager.save(postCategories);
        });

        for (const image of images) {
          const saveResult = await CloudinaryUtil.uploadImage(image.base64);
          const newImage = new ImageEntity();
          newImage.cloudinaryPublicId = saveResult.publicId;
          newImage.post = savedPost;
          await transactionalEntityManager.save(newImage);
        }

        return savedPost;
      });
    } catch (error) {
      console.error('Error creating post:', error);
      throw new Error(`Failed to create post: ${error.message}`);
    }
  }

  async getAllPosts(): Promise<PostResponse[]> {
    try {
      const posts = await PostEntity.createQueryBuilder('post')
        .leftJoinAndSelect('post.images', 'images')
        .leftJoinAndSelect('post.user', 'user')
        .leftJoinAndSelect('post.postCategories', 'postCategories')
        .leftJoinAndSelect('postCategories.category', 'category')
        .leftJoinAndSelect('post.ratings', 'ratings')
        .leftJoinAndSelect('post.violations', 'violations')
        .select([
          'post.id',
          'post.title',
          'post.description',
          'post.price',
          'post.userId',
          'post.campus',
          'post.status',
          'post.type',
          'post.createdAt',
          'post.updatedAt',
          'user.id',
          'user.username',
          'user.email',
          'images.id',
          'images.cloudinaryPublicId',
          'postCategories.id',
          'postCategories.postId',
          'postCategories.categoryId',
          'category.id',
          'category.name',
          'ratings.*',
          'violations.*',
        ])
        .getMany();

      const postResponses = await Promise.all(
        posts.map(async post => {
          const imagesWithBase64 = await Promise.all(
            post.images.map(async image => {
              try {
                return {
                  id: image.id,
                  cloudinaryPublicId: image.cloudinaryPublicId,
                };
              } catch (error) {
                console.error(`Error fetching image ${image.cloudinaryPublicId}:`, error);
                return {
                  id: image.id,
                  cloudinaryPublicId: image.cloudinaryPublicId,
                };
              }
            }),
          );

          return {
            id: post.id,
            title: post.title,
            description: post.description,
            price: post.price,
            userId: post.userId,
            campus: post.campus,
            status: post.status,
            type: post.type,
            user: {
              username: post.user.username,
              email: post.user.email,
            },
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            images: imagesWithBase64,
            postCategories: post.postCategories.map(pc => ({
              id: pc.id,
              postId: pc.postId,
              categoryId: pc.categoryId,
              category: {
                id: pc.category.id,
                name: pc.category.name,
              },
            })),
          };
        }),
      );

      return postResponses;
    } catch (error) {
      console.error('Error in getAllPosts:', error); // Log lỗi
      throw new Error(`Error getting all posts: ${error.message}`);
    }
  }

  async getPostByStatus(status: number, search?: string, categoryIds?: string[]): Promise<PostResponse[]> {
    try {
      const query = await PostEntity.createQueryBuilder('post')
        .leftJoinAndSelect('post.images', 'images')
        .leftJoinAndSelect('post.user', 'user')
        .leftJoinAndSelect('post.postCategories', 'postCategories')
        .leftJoinAndSelect('postCategories.category', 'category')
        .where('post.status = :status', { status })
        .select([
          'post.id',
          'post.title',
          'post.description',
          'post.price',
          'post.userId',
          'post.campus',
          'post.status',
          'post.type',
          'post.createdAt',
          'post.updatedAt',
          'user.username',
          'user.email',
          'images.id',
          'images.cloudinaryPublicId',
          'postCategories.id',
          'postCategories.postId',
          'postCategories.categoryId',
          'category.id',
          'category.name',
        ]);

      if (search) {
        query.andWhere('LOWER(post.title) LIKE :search', {
          search: `%${search.toLowerCase()}%`,
        });
      }

      if (categoryIds && categoryIds.length > 0) {
        query.andWhere('category.id IN (:...categoryIds)', { categoryIds });
      }

      const posts = await query.getMany();
      const postResponses = await Promise.all(
        posts.map(async post => {
          const imagesWithBase64 = await Promise.all(
            post.images.map(async image => {
              return {
                id: image.id,
                cloudinaryPublicId: image.cloudinaryPublicId,
              };
            }),
          );

          return {
            id: post.id,
            title: post.title,
            description: post.description,
            price: post.price,
            userId: post.userId,
            campus: post.campus,
            status: post.status,
            type: post.type,
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            images: imagesWithBase64,
            user: {
              username: post.user.username,
              email: post.user.email,
            },
            postCategories: post.postCategories.map(pc => ({
              id: pc.id,
              postId: pc.postId,
              categoryId: pc.categoryId,
              category: {
                id: pc.category.id,
                name: pc.category.name,
              },
            })),
          };
        }),
      );

      return postResponses;
    } catch (error) {
      console.error('Error getting post by status:', error);
      throw new Error(`Failed to get post by status: ${error.message}`);
    }
  }

  async getPostByUser(userId: string): Promise<PostResponse[]> {
    try {
      const posts = await PostEntity.createQueryBuilder('post')
        .leftJoinAndSelect('post.images', 'images')
        .leftJoinAndSelect('post.user', 'user')
        .leftJoinAndSelect('post.postCategories', 'postCategories')
        .leftJoinAndSelect('postCategories.category', 'category')
        .where('post.userId = :userId', { userId })
        .select([
          'post.id',
          'post.title',
          'post.description',
          'post.price',
          'post.userId',
          'post.campus',
          'post.status',
          'post.type',
          'post.createdAt',
          'post.updatedAt',
          'user.username',
          'user.email',
          'images.id',
          'images.cloudinaryPublicId',
          'postCategories.id',
          'postCategories.postId',
          'postCategories.categoryId',
          'category.id',
          'category.name',
        ])
        .getMany();

      const postResponses = await Promise.all(
        posts.map(async post => {
          const imagesWithBase64 = await Promise.all(
            post.images.map(async image => {
              return {
                id: image.id,
                cloudinaryPublicId: image.cloudinaryPublicId,
              };
            }),
          );

          return {
            id: post.id,
            title: post.title,
            description: post.description,
            price: post.price,
            userId: post.userId,
            campus: post.campus,
            status: post.status,
            type: post.type,
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            images: imagesWithBase64,
            user: {
              username: post.user.username,
              email: post.user.email,
            },
            postCategories: post.postCategories.map(pc => ({
              id: pc.id,
              postId: pc.postId,
              categoryId: pc.categoryId,
              category: {
                id: pc.category.id,
                name: pc.category.name,
              },
            })),
          };
        }),
      );

      return postResponses;
    } catch (error) {
      console.error('Error getting post by User ID:', error);
      throw new Error(`Failed to get post by User ID: ${error.message}`);
    }
  }

  async getPostById(id: string) {
    try {
      const post = await PostEntity.findOne({ where: { id }, relations: ['user'] });

      if (!post) {
        return undefined;
      }

      return post;
    } catch (error) {
      console.error('Error getting post by ID:', error);
      throw new Error(`Failed to get post by ID: ${error.message}`);
    }
  }

  async confirmPostById(id: string): Promise<PostEntity> {
    const post = await this.getPostById(id);
    post.status = PostStatus.Confirmed;
    await post.save();
    return post;
  }

  async rejectPostById(id: string): Promise<PostEntity> {
    const post = await this.getPostById(id);
    post.status = PostStatus.Rejected;
    await post.save();
    return post;
  }

  async hidePostById(id: string): Promise<PostEntity> {
    const post = await this.getPostById(id);
    post.status = PostStatus.Hidden;
    await post.save();
    return post;
  }

  async completePostById(id: string): Promise<PostEntity> {
    const post = await this.getPostById(id);
    post.status = PostStatus.Completed;
    await post.save();
    return post;
  }

  // Find Post With Title (auth Seller or Buyer)
  async getPostByTitle(title: string) {
    try {
      const posts = await PostEntity.createQueryBuilder('post')
        .leftJoinAndSelect('post.images', 'images')
        .leftJoinAndSelect('post.user', 'user')
        .leftJoinAndSelect('post.postCategories', 'postCategories')
        .leftJoinAndSelect('postCategories.category', 'category')
        .where('post.title ILIKE :title', { title: `%${title}%` })
        .select([
          'post.id',
          'post.title',
          'post.description',
          'post.price',
          'post.userId',
          'post.campus',
          'post.status',
          'post.type',
          'post.createdAt',
          'post.updatedAt',
          'user.username',
          'user.email',
          'images.id',
          'images.cloudinaryPublicId',
          'postCategories.id',
          'postCategories.postId',
          'postCategories.categoryId',
          'category.id',
          'category.name',
        ])
        .getMany();

      const postResponses = await Promise.all(
        posts.map(async post => {
          const imagesWithBase64 = await Promise.all(
            post.images.map(async image => {
              return {
                id: image.id,
                cloudinaryPublicId: image.cloudinaryPublicId,
              };
            }),
          );

          return {
            id: post.id,
            title: post.title,
            description: post.description,
            price: post.price,
            userId: post.userId,
            campus: post.campus,
            status: post.status,
            type: post.type,
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            images: imagesWithBase64,
            user: {
              username: post.user.username,
              email: post.user.email,
            },
            postCategories: post.postCategories.map(pc => ({
              id: pc.id,
              postId: pc.postId,
              categoryId: pc.categoryId,
              category: {
                id: pc.category.id,
                name: pc.category.name,
              },
            })),
          };
        }),
      );

      return postResponses;
    } catch (error) {
      console.error('Error getting post by title:', error);
      throw new Error(`Failed to get post by title: ${error.message}`);
    }
  }

  async createComment(userId: string, postId: string, content: string) {
    try {
      const comment = new CommentEntity();
      comment.userId = userId;
      comment.postId = postId;
      comment.content = content;
      await comment.save();

      const savedComment = await CommentEntity.findOneOrFail({
        where: { id: comment.id },
        relations: ['user'],
      });

      return savedComment;
    } catch (error) {
      console.error('Error create comment:', error);
      throw new Error(`Failed to create comment: ${error.message}`);
    }
  }

  async getCommentsByPost(postId: string) {
    try {
      const comments = await CommentEntity.find({
        where: { postId: postId },
        relations: ['user'],
        order: { id: 'ASC' },
      });

      return comments;
    } catch (error) {
      console.error('Error create comment:', error);
      throw new Error(`Failed to create comment: ${error.message}`);
    }
  }
}
