export interface PostResponse {
  id: string;
  title: string;
  description: string;
  price: number;
  userId: string;
  campus: string;
  status: number;
  type: number;
  user: {
    username: string;
    email: string;
  };
  createdAt: Date;
  updatedAt: Date;
  images: {
    id: string;
    cloudinaryPublicId: string;
  }[];
  postCategories: {
    id: string;
    postId: string;
    categoryId: string;
    category: {
      id: string;
      name: string;
    };
  }[];
}
