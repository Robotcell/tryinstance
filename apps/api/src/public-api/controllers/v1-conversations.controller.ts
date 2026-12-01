import {
  Controller,
  Get,
  Post,
  Param,
  Query,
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

@Controller('v1/conversations')
@Public()
@UseGuards(PublicApiKeyGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })
export class V1ConversationsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly salesChatService: SalesChatService,
  ) {}

  @Get()
  async listConversations(
    @Req() req: any,
    @Query('page') pageRaw?: string,
    @Query('limit') limitRaw?: string,
    @Query('aiActive') aiActiveRaw?: string,
    @Query('stage') stage?: string,
    @Query('archived') archivedRaw?: string,
  ) {
    const page = Math.max(1, Number(pageRaw) || 1);
    const limit = Math.min(100, Math.max(1, Number(limitRaw) || 25));
    const skip = (page - 1) * limit;

    const where: any = {
      instagramAccount: { companyId: req.companyId },
    };

    if (aiActiveRaw !== undefined) {
      where.isAiActive = aiActiveRaw === 'true';
    }
    if (stage) {
      where.currentFunnelStage = stage;
    }
    if (archivedRaw === 'true') {
      where.archivedAt = { not: null };
    } else if (archivedRaw === 'false' || archivedRaw === undefined) {
      where.archivedAt = null;
    }

    const [conversations, total] = await Promise.all([
      this.prisma.conversation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { lastMessageAt: 'desc' },
        include: {
          assignedTo: { select: { id: true, name: true, email: true, role: true } },
          messages: {
            orderBy: { sentAt: 'desc' },
            take: 1,
          },
        },
      }),
      this.prisma.conversation.count({ where }),
    ]);

    return {
      status: 'success',
      data: conversations.map((c) => ({
        id: c.id,
        instagram_account_id: c.instagramAccountId,
        participant_id: c.participantId,
        participant_username: c.participantUsername,
        is_ai_active: c.isAiActive,
        funnel_stage: c.currentFunnelStage,
        assigned_to: c.assignedTo || null,
        last_message_at: c.lastMessageAt,
        last_message: c.messages[0]
          ? {
              id: c.messages[0].id,
              direction: c.messages[0].direction,
              content: c.messages[0].content,
              sent_at: c.messages[0].sentAt,
            }
          : null,
        created_at: c.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    };
  }

  @Get(':id/messages')
  async getMessages(
    @Req() req: any,
    @Param('id') id: string,
    @Query('limit') limitRaw?: string,
  ) {
    const conv = await this.prisma.conversation.findFirst({
      where: {
        id,
        instagramAccount: { companyId: req.companyId },
      },
    });

    if (!conv) {
      throw new NotFoundException({
        status: 'error',
        message: 'Conversation not found',
        code: 404,
      });
    }

    const limit = Math.min(100, Math.max(1, Number(limitRaw) || 50));
    const messages = await this.prisma.message.findMany({
      where: { conversationId: conv.id },
      orderBy: { sentAt: 'desc' },
      take: limit,
    });

    return {
      status: 'success',
      data: messages.reverse().map((m) => ({
        id: m.id,
        direction: m.direction,
        message_type: m.messageType,
        content: m.content,
        sent_at: m.sentAt,
      })),
    };
  }

  @Post(':id/toggle-ai')
  async toggleAi(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { isAiActive: boolean },
  ) {
    if (typeof body?.isAiActive !== 'boolean') {
      throw new BadRequestException({
        status: 'error',
        message: 'isAiActive (boolean) is required',
        code: 400,
      });
    }

    const result = await this.salesChatService.toggleAi(req.companyId, id, body.isAiActive);
    return {
      status: 'success',
      data: result,
    };
  }

  @Post(':id/notes')
  async addNote(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { note: string },
  ) {
    if (!body?.note || typeof body.note !== 'string') {
      throw new BadRequestException({
        status: 'error',
        message: 'note (string) is required',
        code: 400,
      });
    }

    const result = await this.salesChatService.postWhisperNote(req.companyId, id, body.note.trim());
    return {
      status: 'success',
      data: result,
    };
  }

  @Post(':id/close-deal')
  async closeDeal(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { dealValue?: number; notes?: string },
  ) {
    const result = await this.salesChatService.closeDeal(
      req.companyId,
      id,
      body?.dealValue,
      body?.notes,
    );
    return {
      status: 'success',
      data: result,
    };
  }
}
