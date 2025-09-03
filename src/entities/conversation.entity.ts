import { BaseEntity, Column, Entity, JoinTable, ManyToMany, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { MessageEntity } from './message.entity';
import { ParticipantEntity } from './participant.entity';

@Entity('conversations')
export class ConversationEntity extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToMany(() => ParticipantEntity, participant => participant.conversation)
  participants: ParticipantEntity[];

  @OneToMany(() => MessageEntity, message => message.conversation)
  messages: MessageEntity[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
