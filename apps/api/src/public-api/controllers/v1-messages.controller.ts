import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PublicApiKeyGuard } from '../guards/public-api-key.guard';
import { Public } from '../../common/decorators/public.decorator';
import { Throttle } from '@nestjs/throttler';
import { PrismaService } from '../../prisma/prisma.service';
import { SalesChatService } from '../../sales-chat/sales-chat.service';
import { V1SendMessageDto } from '../dto/v1-sending.dto';

@Controller('v1/messages')
@Public()
@UseGuards(PublicApiKeyGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })
export class V1MessagesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly salesChatService: SalesChatService,
  ) { }

  @Post('send')
  async sendMessage(@Req() req: any, @Body() dto: V1SendMessageDto) {
    // 1. Resolve target contact
    const profile = await this.prisma.instagramUserProfile.findFirst({
      where: {
        id: dto.contactId,
        instagramAccount: { companyId: req.companyId },
      },
    });

    if (!profile) {
      throw new NotFoundException({
        status: 'error',
        message: 'Recipient contact not found in this workspace',
        code: 404,
      });
    }

    // 2. Find conversation and check 24-hour Meta messaging window
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        instagramAccountId: profile.instagramAccountId,
        participantId: profile.instagramUserId,
      },
      include: {
        messages: {
          where: { direction: 'INBOUND' },
          orderBy: { sentAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!conversation) {
      throw new BadRequestException({
        status: 'error',
        message: 'Instagram policy violation: Cannot send a message to a contact who has never initiated a message with your account.',
        code: 400,
      });
    }

    const latestInbound = conversation.messages[0];
    if (!latestInbound) {
      throw new BadRequestException({
        status: 'error',
        message: 'Instagram policy violation: No inbound message found from this contact to establish a conversation window.',
        code: 400,
      });
    }

    const elapsedMs = Date.now() - new Date(latestInbound.sentAt).getTime();
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;

    if (elapsedMs > twentyFourHoursMs) {
      throw new BadRequestException({
        status: 'error',
        message: 'Instagram policy violation: Recipient last messaged more than 24 hours ago. Standard messaging outside this window violates Meta Instagram policies.',
        code: 400,
      });
    }

    // 3. Dispatch message through sales-chat service
    const sent = await this.salesChatService.sendMessage(
      req.companyId,
      conversation.id,
      dto.text,
      dto.mediaUrl,
    );

    return {
      status: 'success',
      data: {
        message_id: sent?.message?.id || 'queued',
        conversation_id: conversation.id,
        contact_id: profile.id,
        ig_username: profile.username,
        text: dto.text,
        sent_at: sent?.message?.sentAt || new Date(),
      },
    };
  }
}
