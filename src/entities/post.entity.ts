import { BaseEntity, Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { CommentEntity } from './comment.entity';
import { ImageEntity } from './image.entity';
import { PostCategoryEntity } from './post_categories.entity';
import { RatingEntity } from './rating.entity';
import { UserEntity } from './user.entity';
import { ViolationEntity } from './violation.entity';

@Entity('posts')
export class PostEntity extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'varchar', length: 255 })
  description: string;

  @Column({ type: 'float' })
  price: number;

  @Column()
  userId: string;

  @Column()
  campus: string;

  @ManyToOne(() => UserEntity, user => user.posts)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column()
  status: number;

  @Column()
  type: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => CommentEntity, comment => comment.post)
  comments: CommentEntity[];

  @OneToMany(() => PostCategoryEntity, postCategory => postCategory.post)
  postCategories: PostCategoryEntity[];

  @OneToMany(() => RatingEntity, rating => rating.post)
  ratings: RatingEntity[];

  @OneToMany(() => ImageEntity, image => image.post)
  images: ImageEntity[];

  @OneToMany(() => ViolationEntity, violation => violation.post)
  violations: ViolationEntity[];
}
