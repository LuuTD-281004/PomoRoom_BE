import { BaseEntity, Column, Entity, ManyToMany, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { CommentEntity } from './comment.entity';
import { ConversationEntity } from './conversation.entity';
import { MessageEntity } from './message.entity';
import { ParticipantEntity } from './participant.entity';
import { PostEntity } from './post.entity';
import { RatingEntity } from './rating.entity';
import { RequestEntity } from './request.entity';
import { UserRoleEntity } from './user_role.entity';
import { ViolationEntity } from './violation.entity';

@Entity('users')
export class UserEntity extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  provider: string;

  @Column({ type: 'varchar', length: 255 })
  googleId: string;

  @Column({ type: 'integer', default: 1 })
  isActive: number;

  @OneToMany(() => UserRoleEntity, userRole => userRole.user)
  userRoles: UserRoleEntity[];

  @OneToMany(() => PostEntity, post => post.user)
  posts: PostEntity[];

  @OneToMany(() => ViolationEntity, violation => violation.reportedUser)
  violations: ViolationEntity[];

  @OneToMany(() => ViolationEntity, violation => violation.reporter)
  reportedViolations: ViolationEntity[];

  @OneToMany(() => RatingEntity, rating => rating.user)
  ratings: RatingEntity[];

  @OneToMany(() => RequestEntity, request => request.user)
  requests: RequestEntity[];

  @OneToMany(() => CommentEntity, comment => comment.user)
  comments: CommentEntity[];

  @OneToMany(() => MessageEntity, message => message.sender)
  messages: MessageEntity[];

  @ManyToMany(() => ConversationEntity, conversation => conversation.participants)
  conversations: ConversationEntity[];

  @OneToMany(() => ParticipantEntity, participant => participant.user)
  participants: ParticipantEntity[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
