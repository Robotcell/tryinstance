import {
  Injectable,
  Logger,
  Optional,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AiConnectorsService } from '../ai-connectors/ai-connectors.service';

import { InstagramPostsService } from './services/instagram-posts.service';
import { InstagramAuthService } from './services/instagram-auth.service';
import { InstagramMediaService } from './services/instagram-media.service';
import { InstagramCommentsService } from './services/instagram-comments.service';
import { InstagramWebhookRouterService } from './services/instagram-webhook-router.service';
import { InstagramAutomationRunnerService } from './services/instagram-automation-runner.service';
import { InstagramAiAgentService } from './services/instagram-ai-agent.service';
import { InstagramIcebreakersService } from './services/instagram-icebreakers.service';
import { UpdateIcebreakersDto } from './dto/instagram.dto';

@Injectable()
export class InstagramService {
  private readonly logger = new Logger(InstagramService.name);

  private readonly postsService: InstagramPostsService;
  private readonly authService: InstagramAuthService;
  private readonly mediaService: InstagramMediaService;
  private readonly commentsService: InstagramCommentsService;
  private readonly webhookRouterService: InstagramWebhookRouterService;
  private readonly runnerService: InstagramAutomationRunnerService;
  private readonly aiAgentService: InstagramAiAgentService;
  private readonly icebreakersService: InstagramIcebreakersService;

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly aiConnectorsService?: AiConnectorsService,
    @Optional() private readonly redisService?: RedisService,
    @Optional() postsService?: InstagramPostsService,
    @Optional() authService?: InstagramAuthService,
    @Optional() mediaService?: InstagramMediaService,
    @Optional() commentsService?: InstagramCommentsService,
    @Optional() webhookRouterService?: InstagramWebhookRouterService,
    @Optional() runnerService?: InstagramAutomationRunnerService,
    @Optional() aiAgentService?: InstagramAiAgentService,
    @Optional() icebreakersService?: InstagramIcebreakersService,
  ) {
    this.postsService = postsService ?? new InstagramPostsService(prisma);
    this.authService = authService ?? new InstagramAuthService(prisma);
    this.mediaService = mediaService ?? new InstagramMediaService(prisma);
    this.icebreakersService = icebreakersService ?? new InstagramIcebreakersService(prisma);
    this.runnerService = runnerService ?? new InstagramAutomationRunnerService(prisma, redisService, aiConnectorsService);
    this.aiAgentService = aiAgentService ?? new InstagramAiAgentService(prisma, redisService, aiConnectorsService);
    if (!(this.runnerService as any).aiAgentService) {
      (this.runnerService as any).aiAgentService = this.aiAgentService;
    }
    if (!(this.aiAgentService as any).runnerService) {
      (this.aiAgentService as any).runnerService = this.runnerService;
    }
    this.commentsService = commentsService ?? new InstagramCommentsService(prisma, redisService, this.mediaService, this.runnerService);
    this.webhookRouterService = webhookRouterService ?? new InstagramWebhookRouterService(prisma, redisService, this.commentsService, this.runnerService, this.aiAgentService);
  }

  // ==========================================
  // 1. Authentication & Accounts
  // ==========================================

  getOAuthUrl(userId: string, setupMode?: string, origin?: string): string {
    return this.authService.getOAuthUrl(userId, setupMode, origin);
  }

  async handleOAuthCallback(code: string, state: string, requestOrigin?: string): Promise<string> {
    return this.authService.handleOAuthCallback(
      code,
      state,
      requestOrigin,
      (accountId, token) => this.syncRecentMetaConversations(accountId, token),
    );
  }

  async getAccounts(userId: string) {
    return this.authService.getAccounts(userId);
  }

  async disconnectAccount() {
    return this.authService.disconnectAccount();
  }

  // ==========================================
  // 2. Media, Profiles & UGC Story Mentions
  // ==========================================

  async getMedia(
    userId: string,
    accountId: string,
    type: 'post' | 'reel' | 'story' | 'all' = 'all',
    limit: number = 25,
    after?: string,
  ) {
    return this.mediaService.getMedia(userId, accountId, type, limit, after);
  }

  async likeInstagramComment(
    accessTokenOrAccountId: string,
    instagramUserIdOrCommentId: string,
    commentId?: string,
  ): Promise<boolean> {
    if (commentId !== undefined) {
      return this.mediaService.likeInstagramComment(
        accessTokenOrAccountId,
        instagramUserIdOrCommentId,
        commentId,
      );
    }
    const account = await this.prisma.instagramAccount.findUnique({
      where: { id: accessTokenOrAccountId },
      select: { accessToken: true, instagramUserId: true, webhookUserId: true },
    });
    if (!account?.accessToken) return false;
    return this.mediaService.likeInstagramComment(
      account.accessToken,
      account.webhookUserId || account.instagramUserId,
      instagramUserIdOrCommentId,
    );
  }

  async getProfiles(
    companyId: string,
    accountId: string,
    limit: number = 20,
    offset: number = 0,
    qualifiedOnly?: boolean,
  ) {
    return this.mediaService.getProfiles(companyId, accountId, limit, offset, qualifiedOnly);
  }

  async getStoryMentions(
    companyId: string,
    accountId?: string,
    status?: string,
    limit: number = 50,
  ) {
    return this.mediaService.getStoryMentions(companyId, accountId, status, limit);
  }

  async updateStoryMentionStatus(
    companyId: string,
    mentionId: string,
    repostStatus: string,
  ) {
    return this.mediaService.updateStoryMentionStatus(companyId, mentionId, repostStatus);
  }

  // ==========================================
  // 3. Webhook Verification & Routing
  // ==========================================

  verifyWebhookSignature(rawBody: string | Buffer, signature: string): boolean {
    return this.webhookRouterService.verifyWebhookSignature(rawBody, signature);
  }

  async processWebhookEvent(body: any) {
    return this.webhookRouterService.processWebhookEvent(body);
  }

  async processMessagingEvent(messagingEvent: any): Promise<void> {
    return this.webhookRouterService.processMessagingEvent(messagingEvent);
  }

  async processEchoMessagingEvent(messagingEvent: any): Promise<void> {
    return this.webhookRouterService.processEchoMessagingEvent(messagingEvent);
  }

  async syncRecentMetaConversations(instagramAccountId: string, accessToken: string) {
    return this.webhookRouterService.syncRecentMetaConversations(instagramAccountId, accessToken);
  }

  async getWebhookDebug(companyId: string, limit: number = 50) {
    return this.webhookRouterService.getWebhookDebug(companyId, limit);
  }

  // ==========================================
  // 4. Comments Processing
  // ==========================================

  async processCommentEvent(recipientAccountId: string, commentValue: any, isLive = false) {
    return this.commentsService.processCommentEvent(recipientAccountId, commentValue, isLive);
  }

  // ==========================================
  // 5. Automation Graph Execution
  // ==========================================

  async resumeWaitingExecution(
    instagramAccount: any,
    senderId: string,
    conversationId: string,
    messageText: string,
  ): Promise<boolean> {
    return this.runnerService.resumeWaitingExecution(
      instagramAccount,
      senderId,
      conversationId,
      messageText,
    );
  }

  async triggerMatchingAutomations(
    instagramAccount: any,
    senderId: string,
    conversationId: string,
    messageText: string,
    options?: any,
  ): Promise<void> {
    return this.runnerService.triggerMatchingAutomations(
      instagramAccount,
      senderId,
      conversationId,
      messageText,
      options,
    );
  }

  async resolveExecutableActionNodes(
    nodes: any[],
    startNodeIds: string[],
    context: any,
  ): Promise<any[]> {
    return this.runnerService.resolveExecutableActionNodes(nodes, startNodeIds, context);
  }

  async scheduleNextFollowUp(
    instagramAccountId: string,
    senderId: string,
    conversationId: string,
    config: any,
    stepIndex: number,
  ): Promise<void> {
    return this.runnerService.scheduleNextFollowUp(
      instagramAccountId,
      senderId,
      conversationId,
      config,
      stepIndex,
    );
  }

  async executeAutomationBranchPath(
    automationId: string,
    targetNodeId: string,
    instagramAccount: any,
    senderId: string,
    conversationId: string,
    messageText: string,
  ): Promise<void> {
    return this.runnerService.executeAutomationBranchPath(
      automationId,
      targetNodeId,
      instagramAccount,
      senderId,
      conversationId,
      messageText,
    );
  }

  // ==========================================
  // 6. Autonomous AI Agent Pipeline
  // ==========================================

  async extractContactInfoFromText(
    instagramAccountId: string,
    senderId: string,
    username: string | null | undefined,
    messageText: string,
  ): Promise<{ email?: string; phone?: string }> {
    return this.aiAgentService.extractContactInfoFromText(
      instagramAccountId,
      senderId,
      username,
      messageText,
    );
  }

  formatRichMediaAssetsForAi(assets: any): { text: string; allowedUrls: string[] } {
    return this.aiAgentService.formatRichMediaAssetsForAi(assets);
  }

  async handleAiAgentHandoff(
    instagramAccount: any,
    senderId: string,
    conversationId: string,
    rawConfig: any,
    messageText: string,
    automationId: string,
    executionId?: string,
  ): Promise<void> {
    return this.aiAgentService.handleAiAgentHandoff(
      instagramAccount,
      senderId,
      conversationId,
      rawConfig,
      messageText,
      automationId,
      executionId,
    );
  }

  async executeAutonomousAiAgentPipeline(
    instagramAccount: any,
    senderId: string,
    conversationId: string,
    messageText: string,
    config?: any,
  ): Promise<boolean> {
    return this.aiAgentService.executeAutonomousAiAgentPipeline(
      instagramAccount,
      senderId,
      conversationId,
      messageText,
      config,
    );
  }

  // ==========================================
  // 7. Scheduled Posts & Background Jobs
  // ==========================================

  async getFailedBackgroundJobs(companyId: string, limit = 50, offset = 0) {
    return this.postsService.getFailedBackgroundJobs(companyId, limit, offset);
  }

  async retryFailedBackgroundJobs(companyId: string, jobIds?: string[]) {
    return this.postsService.retryFailedBackgroundJobs(companyId, jobIds);
  }

  async getScheduledPosts(
    companyId: string,
    accountId?: string,
    startDate?: string,
    endDate?: string,
    status?: string,
  ) {
    return this.postsService.getScheduledPosts(companyId, accountId, startDate, endDate, status);
  }

  async createScheduledPost(
    companyId: string,
    data: {
      accountId: string;
      mediaUrls: string[];
      coverUrl?: string;
      mediaType?: 'IMAGE' | 'REEL' | 'CAROUSEL' | 'STORY';
      caption?: string;
      scheduledAt?: string;
      status?: 'DRAFT' | 'SCHEDULED' | 'PROCESSING';
      isDraft?: boolean;
      automationRuleId?: string;
    },
  ) {
    return this.postsService.createScheduledPost(companyId, data);
  }

  async updateScheduledPost(
    companyId: string,
    postId: string,
    data: {
      scheduledAt?: string;
      caption?: string;
      mediaUrls?: string[];
      coverUrl?: string | null;
      mediaType?: 'IMAGE' | 'REEL' | 'CAROUSEL' | 'STORY';
      status?: 'DRAFT' | 'SCHEDULED';
    },
  ) {
    return this.postsService.updateScheduledPost(companyId, postId, data);
  }

  async deleteScheduledPost(companyId: string, postId: string) {
    return this.postsService.deleteScheduledPost(companyId, postId);
  }

  // ==========================================
  // 12. Icebreakers (Conversation Starters)
  // ==========================================

  async getIcebreakers(companyId: string, accountId?: string) {
    return this.icebreakersService.getIcebreakers(companyId, accountId);
  }

  async updateIcebreakers(companyId: string, dto: UpdateIcebreakersDto) {
    return this.icebreakersService.updateIcebreakers(companyId, dto);
  }

  async deleteIcebreakers(companyId: string, accountId?: string) {
    return this.icebreakersService.deleteIcebreakers(companyId, accountId);
  }
}
