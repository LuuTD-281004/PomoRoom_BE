import { Request, Response } from 'express';
import { Body, Get, JsonController, Param, Post, Put, QueryParams, Req, Res, UseBefore } from 'routing-controllers';
import { Inject, Service } from 'typedi';

import AuthMiddleware from '@/middlewares/auth.middleware';
import RoleMiddleware from '@/middlewares/role.middleware';
import { ReadMessageRequest } from '@/requests/read-message.request';

import { SendMessageRequest } from '../requests/chat.request';
import { CreateConversationRequest } from '../requests/conversation.request';
import { ChatService } from '../services/chat.service';

@JsonController('/chat')
@UseBefore(AuthMiddleware)
@Service()
export class ChatController {
  @Inject()
  private chatService: ChatService;

  @Post('/new-conversation')
  @UseBefore(RoleMiddleware(['Seller', 'Buyer']))
  async createConversation(@Body() body: CreateConversationRequest, @Req() req: Request, @Res() res: Response) {
    const result = await this.chatService.createConversation(req.user.sub, body.participantUserId);
    return res.status(200).json({
      message: 'Conversation created successfully',
      result: result,
    });
  }

  @Post('/conversations/:conversationId/message')
  async sendMessage(
    @Param('conversationId') conversationId: string,
    @Body() body: SendMessageRequest,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = await this.chatService.sendMessage(req.user.sub, conversationId, body.content);

    return res.status(200).json({
      message: 'Message sent successfully',
      result: result,
    });
  }

  @Get('/conversations')
  async getConversation(@Req() req: Request, @Res() res: Response) {
    const conversations = await this.chatService.getConversationsByUser(req.user?.sub);
    return res.status(200).json({
      message: 'Conversation fetched successfully',
      result: conversations,
    });
  }

  @Put('/conversations/read')
  async readMessage(@Body() body: ReadMessageRequest, @Res() res: Response) {
    const result = await this.chatService.readMessagesInConversation(body.conversationId);
    return res.status(200).json({
      message: 'Conversation updated successfully',
      result: result,
    });
  }
}
export default ChatController;
