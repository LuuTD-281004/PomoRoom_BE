import { BaseEntity, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { ReportStatus } from '@/enum/report-status';

import { PostEntity } from './post.entity';
import { UserEntity } from './user.entity';

@Entity('violations')
export class ViolationEntity extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  reportedUserId: string;

  @ManyToOne(() => UserEntity, user => user.violations)
  @JoinColumn({ name: 'reportedUserId' })
  reportedUser: UserEntity;

  @Column()
  reporterId: string;

  @Column()
  postId: string;

  @Column({ default: ReportStatus.Created })
  status: number;

  @ManyToOne(() => PostEntity, post => post.violations)
  @JoinColumn({ name: 'postId' })
  post: PostEntity;

  @Column()
  reason: string;

  @ManyToOne(() => UserEntity, user => user.reportedViolations)
  @JoinColumn({ name: 'reporterId' })
  reporter: UserEntity;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
