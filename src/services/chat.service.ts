import { Service } from 'typedi';
import { getManager, getRepository } from 'typeorm';

import { ConversationEntity } from '@/entities/conversation.entity';
import { MessageEntity } from '@/entities/message.entity';
import { ParticipantEntity } from '@/entities/participant.entity';
import { UserEntity } from '@/entities/user.entity';
import { PusherUtil } from '@/utils/pusher.util';

@Service()
export class ChatService {
  async createConversation(userId1: string, userId2: string) {
    return await getManager().transaction(async manager => {
      const conversation = new ConversationEntity();
      const savedConversation = await manager.save(conversation);

      const participant1 = new ParticipantEntity();
      participant1.userId = userId1;
      participant1.conversation = savedConversation;

      const participant2 = new ParticipantEntity();
      participant2.userId = userId2;
      participant2.conversation = savedConversation;

      await manager.save([participant1, participant2]);

      const fullConversation = await manager.findOne(ConversationEntity, {
        where: { id: savedConversation.id },
        relations: ['participants', 'messages'], // eager load relations
      });

      return fullConversation;
    });
  }

  async readMessagesInConversation(conversationId: string) {
    const messages = await MessageEntity.find({
      where: { conversationId },
    });

    if (messages.length > 0) {
      await MessageEntity.update({ conversationId }, { isRead: true });
    }
    return messages;
  }

  async getConversationsByUser(userId: string) {
    const conversations = await ConversationEntity.createQueryBuilder('conversation')
      .leftJoinAndSelect('conversation.participants', 'participant')
      .leftJoinAndSelect('participant.user', 'user')
      .leftJoinAndSelect('conversation.messages', 'message')
      .leftJoinAndSelect('message.sender', 'sender')
      .innerJoin(ParticipantEntity, 'p', 'p.conversationId = conversation.id AND p.userId = :userId', { userId })
      .orderBy('message.createdAt', 'ASC')
      .getMany();
    return conversations;
  }

  async sendMessage(senderId: string, conversationId: string, content: string) {
    try {
      const message = new MessageEntity();
      message.content = content;
      message.senderId = senderId;
      message.conversationId = conversationId;
      await message.save();

      const messageWithSender = await MessageEntity.findOne({
        where: { id: message.id },
        relations: ['sender'],
      });

      await PusherUtil.triggerPusher(messageWithSender, senderId, conversationId);
      return messageWithSender;
    } catch (error) {
      console.error('Error create message', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }
}
