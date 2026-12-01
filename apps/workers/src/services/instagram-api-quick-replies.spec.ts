import { describe, it, expect, vi, beforeEach } from 'vitest';
import { instagramApiService } from './instagram-api.service';

describe('instagramApiService Quick Replies vs Inline Buttons', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('sends native Instagram quick replies array when buttonStyle is quick_replies', async () => {
    let capturedBody: any = null;

    vi.spyOn(global, 'fetch').mockImplementation(async (url: any, init: any) => {
      capturedBody = JSON.parse(init.body);
      return {
        ok: true,
        json: async () => ({ message_id: 'mid_quick_reply_123' }),
      } as any;
    });

    const buttons = [
      { type: 'reply' as const, title: 'Pricing' },
      { type: 'reply' as const, title: 'Book Demo' },
      { type: 'reply' as const, title: 'Contact Support' },
      { type: 'reply' as const, title: 'Free Trial' },
    ];

    const result = await instagramApiService.sendMessage(
      'mock_token',
      'user_123',
      'How can we help you?',
      undefined,
      'TEXT',
      buttons,
      'quick_replies',
    );

    expect(result.success).toBe(true);
    expect(result.messageId).toBe('mid_quick_reply_123');
    expect(capturedBody).toBeDefined();
    expect(capturedBody.recipient.id).toBe('user_123');
    expect(capturedBody.message.text).toBe('How can we help you?');
    expect(Array.isArray(capturedBody.message.quick_replies)).toBe(true);
    expect(capturedBody.message.quick_replies.length).toBe(4);
    expect(capturedBody.message.quick_replies[0]).toEqual({
      content_type: 'text',
      title: 'Pricing',
      payload: 'Pricing',
    });
    expect(capturedBody.message.quick_replies[1]).toEqual({
      content_type: 'text',
      title: 'Book Demo',
      payload: 'Book Demo',
    });
  });

  it('caps quick replies at Meta maximum limit of 13 options', async () => {
    let capturedBody: any = null;

    vi.spyOn(global, 'fetch').mockImplementation(async (url: any, init: any) => {
      capturedBody = JSON.parse(init.body);
      return {
        ok: true,
        json: async () => ({ message_id: 'mid_quick_reply_13' }),
      } as any;
    });

    const buttons = Array.from({ length: 20 }, (_, i) => ({
      type: 'reply' as const,
      title: `Option ${i + 1}`,
    }));

    const result = await instagramApiService.sendMessage(
      'mock_token',
      'user_123',
      'Select one:',
      undefined,
      'TEXT',
      buttons,
      'quick_replies',
    );

    expect(result.success).toBe(true);
    expect(capturedBody.message.quick_replies.length).toBe(13);
  });

  it('retains standard Button Template for inline buttons when buttonStyle is buttons', async () => {
    let capturedBody: any = null;

    vi.spyOn(global, 'fetch').mockImplementation(async (url: any, init: any) => {
      capturedBody = JSON.parse(init.body);
      return {
        ok: true,
        json: async () => ({ message_id: 'mid_inline_btn_123' }),
      } as any;
    });

    const buttons = [
      { type: 'reply' as const, title: 'FAQ' },
      { type: 'link' as const, title: 'Visit Site', url: 'https://tryinstance.vercel.app' },
    ];

    const result = await instagramApiService.sendMessage(
      'mock_token',
      'user_123',
      'Check out our links below:',
      undefined,
      'TEXT',
      buttons,
      'buttons',
    );

    expect(result.success).toBe(true);
    expect(capturedBody.message.attachment).toBeDefined();
    expect(capturedBody.message.attachment.type).toBe('template');
    expect(capturedBody.message.attachment.payload.template_type).toBe('button');
    expect(capturedBody.message.attachment.payload.buttons.length).toBe(2);
    expect(capturedBody.message.attachment.payload.buttons[0]).toEqual({
      type: 'postback',
      title: 'FAQ',
      payload: 'FAQ',
    });
    expect(capturedBody.message.attachment.payload.buttons[1]).toEqual({
      type: 'web_url',
      url: 'https://tryinstance.vercel.app',
      title: 'Visit Site',
    });
  });

  it('falls back to text delivery with bulleted options if quick reply dispatch is rejected', async () => {
    const fetchCalls: any[] = [];

    vi.spyOn(global, 'fetch').mockImplementation(async (url: any, init: any) => {
      const body = JSON.parse(init.body);
      fetchCalls.push(body);

      if (fetchCalls.length === 1) {
        // Meta rejects quick replies
        return {
          ok: false,
          status: 400,
          json: async () => ({ error: { message: 'Quick replies not supported for recipient' } }),
        } as any;
      }

      // Fallback text delivery succeeds
      return {
        ok: true,
        json: async () => ({ message_id: 'mid_fallback_text_999' }),
      } as any;
    });

    const buttons = [
      { type: 'reply' as const, title: 'Option A' },
      { type: 'reply' as const, title: 'Option B' },
    ];

    const result = await instagramApiService.sendMessage(
      'mock_token',
      'user_123',
      'Choose an option:',
      undefined,
      'TEXT',
      buttons,
      'quick_replies',
    );

    expect(result.success).toBe(true);
    expect(result.messageId).toBe('mid_fallback_text_999');
    expect(fetchCalls.length).toBe(2);
    // Second call is text fallback with listed options
    expect(fetchCalls[1].message.text).toContain('Choose an option:');
    expect(fetchCalls[1].message.text).toContain('• Option A');
    expect(fetchCalls[1].message.text).toContain('• Option B');
  });
});
