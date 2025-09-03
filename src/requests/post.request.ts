// src/modules/post/dtos/post.request.ts
import { IsNumber, IsOptional, IsString } from 'class-validator';

export interface CreatePostRequest {
  title: string;
  description: string;
  images: Image[];
  postedBy: string;
  campus: string;
  price: number;
  type: number;
  categories: string[];
}

export interface Image {
  name: string;
  base64: string;
}

export interface UpdatePostRequest {
  title?: string;
  description?: string;
  images?: string[];
}

export interface DeletePostRequest {
  postId: string; // ID của bài viết cần xóa
}

export class SearchPostsParams {
  @IsString()
  @IsOptional()
  title?: string;
}
