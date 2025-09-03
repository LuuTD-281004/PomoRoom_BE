import { Service } from 'typedi';

import { RatingEntity } from '@/entities/rating.entity';

@Service()
export class RatingService {
  async getRatingInPostByUser(userId: string, postId: string) {
    try {
      const rating = await RatingEntity.findOne({ where: { userId: userId, postId: postId } });
      return rating;
    } catch (error) {
      console.error('Error create report:', error);
      throw new Error(`Failed to create report: ${error.message}`);
    }
  }

  async ratingPost(userId: string, postId: string, star: number) {
    try {
      let rating = await RatingEntity.findOne({ where: { userId: userId, postId: postId } });
      if (rating) {
        rating.star = star;
        await rating.save();
      } else {
        rating = new RatingEntity();
        rating.postId = postId;
        rating.userId = userId;
        rating.star = star;
        await rating.save();
      }
      return rating;
    } catch (error) {
      console.error('Error create report:', error);
      throw new Error(`Failed to create report: ${error.message}`);
    }
  }
}
