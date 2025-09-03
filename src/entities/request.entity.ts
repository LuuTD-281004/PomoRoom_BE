import { BaseEntity, Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { RequestStatus } from '@/enum/request-status';

import { RequestTypeEntity } from './request_type.entity';
import { UserEntity } from './user.entity';

@Entity('requests')
export class RequestEntity extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  description: string;

  @Column()
  userId: string;

  @ManyToOne(() => UserEntity, user => user.requests)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column()
  requestTypeId: string;

  @ManyToOne(() => RequestTypeEntity, requestType => requestType.requests)
  @JoinColumn({ name: 'requestTypeId' })
  requestType: RequestTypeEntity;

  @Column({ default: RequestStatus.Created })
  status: number;

  @Column({ nullable: true })
  response: string | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
