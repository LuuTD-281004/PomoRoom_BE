import { pusher } from '@/config';
import { MessageEntity } from '@/entities/message.entity';
import { UserEntity } from '@/entities/user.entity';

export class PusherUtil {
  static async triggerPusher(message: MessageEntity, senderId: string, conversationId: string) {
    const chatChannel = `private-chat-${conversationId}`;
    pusher.trigger(chatChannel, 'new-message', {
      id: message.id,
      message: message,
      senderId: senderId,
      conversationId: conversationId,
      createdAt: message.createdAt,
    });
  }
}
