export interface InstanceApiConfig {
  baseUrl: string;
  apiKey: string;
}

export class InstanceClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(config?: Partial<InstanceApiConfig>) {
    this.baseUrl = (config?.baseUrl || process.env.INSTANCE_API_URL || 'https://tryinstance.vercel.app').replace(/\/+$/, '');
    this.apiKey = config?.apiKey || process.env.INSTANCE_API_KEY || '';

    if (!this.apiKey) {
      console.error('[Instance MCP] Warning: INSTANCE_API_KEY environment variable is not set.');
    }
  }

  private async request<T = any>(method: string, path: string, options: { query?: Record<string, any>; body?: any } = {}): Promise<T> {
    const url = new URL(`${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`);

    if (options.query) {
      Object.entries(options.query).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.append(k, String(v));
        }
      });
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Key': this.apiKey,
    };

    const res = await fetch(url.toString(), {
      method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const json: any = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error(
          `[Feature Unavailable] Endpoint not found on this server. If you are connected to Instance Community Edition (OSS), this feature is not enabled on your self-hosted server. It is available on Instance Cloud (https://tryinstance.vercel.app).`
        );
      }
      const errMsg = json.message || json.error || `Request failed with status ${res.status}`;
      throw new Error(`[Instance API Error ${res.status}] ${errMsg}`);
    }

    return json;
  }

  // Workspace
  async getWorkspaceInfo() {
    return this.request('GET', '/api/v1/workspace/info');
  }

  async getTags() {
    return this.request('GET', '/api/v1/tags');
  }

  async createTag(name: string) {
    return this.request('POST', '/api/v1/tags', { body: { name } });
  }

  async deleteTag(name: string) {
    return this.request('DELETE', `/api/v1/tags/${encodeURIComponent(name)}`);
  }

  async getAutomations() {
    return this.request('GET', '/api/v1/automations');
  }

  async getPipelines() {
    return this.request('GET', '/api/v1/pipelines');
  }

  // Contacts
  async listContacts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    tag?: string;
    qualified?: string;
    minScore?: number;
    maxScore?: number;
    createdAfter?: string;
    updatedAfter?: string;
    sortBy?: 'newest' | 'oldest' | 'score_desc' | 'updated';
  }) {
    return this.request('GET', '/api/v1/contacts', { query: params });
  }

  async getContactMessages(id: string, limit?: number) {
    return this.request('GET', `/api/v1/contacts/${id}/messages`, { query: { limit } });
  }

  async getContactExecutions(id: string, limit?: number) {
    return this.request('GET', `/api/v1/contacts/${id}/executions`, { query: { limit } });
  }

  async findContact(params: { username?: string; email?: string; phone?: string }) {
    return this.request('GET', '/api/v1/contacts/find', { query: params });
  }

  async getContact(id: string) {
    return this.request('GET', `/api/v1/contacts/${id}`);
  }

  async createContact(data: {
    username?: string;
    name?: string;
    email?: string;
    phone?: string;
    status?: string;
    tags?: string[];
  }) {
    return this.request('POST', '/api/v1/contacts', { body: data });
  }

  async updateContact(id: string, data: { name?: string; email?: string; phone?: string; status?: string; tags?: string[] }) {
    return this.request('PATCH', `/api/v1/contacts/${id}`, { body: data });
  }

  async addTags(id: string, tags: string[]) {
    return this.request('POST', `/api/v1/contacts/${id}/tags`, { body: { tags } });
  }

  async removeTag(id: string, tagName: string) {
    return this.request('DELETE', `/api/v1/contacts/${id}/tags/${encodeURIComponent(tagName)}`);
  }

  async updateStatus(id: string, status: string) {
    return this.request('POST', `/api/v1/contacts/${id}/status`, { body: { status } });
  }

  async listTeamMembers() {
    return this.request('GET', '/api/v1/contacts/team');
  }

  async assignContact(contactId: string, assignedToUserId?: string | null) {
    return this.request('POST', `/api/v1/contacts/${contactId}/assign`, {
      body: { assignedToUserId: assignedToUserId ?? null },
    });
  }

  // Automations
  async triggerAutomation(automationId: string, params: { contactId?: string; username?: string; variables?: Record<string, any> }) {
    return this.request('POST', `/api/v1/automations/${automationId}/trigger`, { body: params });
  }

  async getAutomationExecutions(automationId: string, limit?: number) {
    return this.request('GET', `/api/v1/automations/${automationId}/executions`, { query: { limit } });
  }

  async updateAutomation(automationId: string, data: { isActive?: boolean; name?: string }) {
    return this.request('PATCH', `/api/v1/automations/${automationId}`, { body: data });
  }

  // Messaging
  async sendMessage(contactId: string, text: string, mediaUrl?: string) {
    return this.request('POST', '/api/v1/messages/send', { body: { contactId, text, mediaUrl } });
  }

  // Content Scheduling
  async listScheduledPosts(params?: { startDate?: string; endDate?: string; status?: string }) {
    return this.request('GET', '/api/v1/posts', { query: params });
  }

  async schedulePost(data: { mediaUrls: string[]; caption: string; scheduledAt: string; mediaType?: string }) {
    return this.request('POST', '/api/v1/posts/schedule', { body: data });
  }

  async cancelScheduledPost(postId: string) {
    return this.request('DELETE', `/api/v1/posts/${postId}`);
  }

  // Audience Lists & Segmentation
  async getAudienceLists() {
    return this.request('GET', '/api/v1/audience-lists');
  }

  async createAudienceList(data: { name: string; description?: string; color?: string }) {
    return this.request('POST', '/api/v1/audience-lists', { body: data });
  }

  async queryAudienceContacts(listId: string, params?: { channelFilter?: string; search?: string; minScore?: number; maxScore?: number; page?: number; limit?: number }) {
    return this.request('GET', `/api/v1/audience-lists/${listId}/contacts`, { query: params });
  }

  async assignToAudienceList(listId: string, contactIds: string[]) {
    return this.request('POST', `/api/v1/audience-lists/${listId}/assign`, { body: { contactIds } });
  }

  async deleteAudienceList(listId: string) {
    return this.request('DELETE', `/api/v1/audience-lists/${listId}`);
  }

  // Conversations & Sales Chat
  async listConversations(params?: { page?: number; limit?: number; aiActive?: string; stage?: string; archived?: string }) {
    return this.request('GET', '/api/v1/conversations', { query: params });
  }

  async getConversationMessages(id: string, limit?: number) {
    return this.request('GET', `/api/v1/conversations/${id}/messages`, { query: { limit } });
  }

  async toggleConversationAi(id: string, isAiActive: boolean) {
    return this.request('POST', `/api/v1/conversations/${id}/toggle-ai`, { body: { isAiActive } });
  }

  async addConversationNote(id: string, note: string) {
    return this.request('POST', `/api/v1/conversations/${id}/notes`, { body: { note } });
  }

  async closeDeal(id: string, data?: { dealValue?: number; notes?: string }) {
    return this.request('POST', `/api/v1/conversations/${id}/close-deal`, { body: data || {} });
  }

  // Bio Links
  async getBioPage() {
    return this.request('GET', '/api/v1/bio-links');
  }

  async updateBioPage(data: { displayName?: string; bio?: string; location?: string; isPublished?: boolean }) {
    return this.request('PATCH', '/api/v1/bio-links', { body: data });
  }

  async listBioLinks() {
    return this.request('GET', '/api/v1/bio-links/links');
  }

  async addBioLink(data: { title: string; url: string; subtitle?: string; isActive?: boolean }) {
    return this.request('POST', '/api/v1/bio-links/links', { body: data });
  }

  async deleteBioLink(linkId: string) {
    return this.request('DELETE', `/api/v1/bio-links/links/${linkId}`);
  }

  async listBioProducts() {
    return this.request('GET', '/api/v1/bio-links/products');
  }

  async listBioLeads() {
    return this.request('GET', '/api/v1/bio-links/leads');
  }

  async getBioAnalytics(days?: number) {
    return this.request('GET', '/api/v1/bio-links/analytics', { query: { days } });
  }

  // Analytics
  async getAnalyticsOverview(days?: number) {
    return this.request('GET', '/api/v1/analytics/overview', { query: { days } });
  }

  async getAnalyticsFunnel(days?: number) {
    return this.request('GET', '/api/v1/analytics/funnel', { query: { days } });
  }

  // Instagram Content & Icebreakers
  async getInstagramMedia(accountId?: string) {
    return this.request('GET', '/api/v1/instagram/media', { query: { accountId } });
  }

  async getStoryMentions(accountId?: string, status?: string) {
    return this.request('GET', '/api/v1/instagram/story-mentions', { query: { accountId, status } });
  }

  async getIcebreakers(accountId?: string) {
    return this.request('GET', '/api/v1/instagram/icebreakers', { query: { accountId } });
  }

  async updateIcebreakers(data: { accountId?: string; icebreakers: Array<{ question: string; payload: string }> }) {
    return this.request('POST', '/api/v1/instagram/icebreakers', { body: data });
  }

  // Webhooks
  async listWebhooks() {
    return this.request('GET', '/api/v1/webhooks');
  }

  async createWebhook(data: { url: string; description?: string; events?: string[] }) {
    return this.request('POST', '/api/v1/webhooks', { body: data });
  }

  async testWebhook(id: string) {
    return this.request('POST', `/api/v1/webhooks/${id}/test`);
  }

  async deleteWebhook(id: string) {
    return this.request('DELETE', `/api/v1/webhooks/${id}`);
  }
}
