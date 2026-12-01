import { describe, it, expect, vi, beforeEach } from 'vitest';
import { instagramApiService } from './instagram-api.service';

describe('instagramApiService Generic Template Carousel', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('correctly constructs and dispatches a multi-card generic template carousel', async () => {
    const capturedCalls: any[] = [];

    vi.spyOn(global, 'fetch').mockImplementation(async (url: any, init: any) => {
      capturedCalls.push({
        url,
        body: JSON.parse(init.body),
      });
      return {
        ok: true,
        json: async () => ({ message_id: 'mid_carousel_success_789' }),
      } as any;
    });

    const carouselCards = [
      {
        id: 'card-1',
        title: 'Sneaker Alpha',
        subtitle: 'High performance running shoe',
        imageUrl: 'https://example.com/shoe-alpha.jpg',
        buttons: [
          { type: 'link' as const, title: 'Buy Now', url: 'https://example.com/alpha' },
          { type: 'reply' as const, title: 'Check Sizes' },
        ],
      },
      {
        id: 'card-2',
        title: 'Sneaker Beta',
        subtitle: 'Lightweight everyday runner',
        imageUrl: 'https://example.com/shoe-beta.jpg',
        buttons: [
          { type: 'link' as const, title: 'Buy Now', url: 'https://example.com/beta' },
          { type: 'reply' as const, title: 'More Colors' },
        ],
      },
    ];

    const result = await instagramApiService.sendMessage(
      'mock_access_token',
      'recipient_user_999',
      'Check out our newest collection:',
      undefined,
      'TEXT',
      undefined,
      'buttons',
      carouselCards,
    );

    expect(result.success).toBe(true);
    expect(result.messageId).toBe('mid_carousel_success_789');

    // Should first send the caption text
    expect(capturedCalls.length).toBe(2);
    expect(capturedCalls[0].body).toEqual({
      recipient: { id: 'recipient_user_999' },
      messaging_type: 'RESPONSE',
      message: { text: 'Check out our newest collection:' },
    });

    // Should then send the generic template carousel payload
    const carouselPayload = capturedCalls[1].body;
    expect(carouselPayload.recipient.id).toBe('recipient_user_999');
    expect(carouselPayload.message.attachment.type).toBe('template');
    expect(carouselPayload.message.attachment.payload.template_type).toBe('generic');

    const elements = carouselPayload.message.attachment.payload.elements;
    expect(elements.length).toBe(2);

    expect(elements[0]).toEqual({
      title: 'Sneaker Alpha',
      subtitle: 'High performance running shoe',
      image_url: 'https://example.com/shoe-alpha.jpg',
      buttons: [
        {
          type: 'web_url',
          url: 'https://example.com/alpha',
          title: 'Buy Now',
        },
        {
          type: 'postback',
          title: 'Check Sizes',
          payload: 'Check Sizes',
        },
      ],
    });

    expect(elements[1]).toEqual({
      title: 'Sneaker Beta',
      subtitle: 'Lightweight everyday runner',
      image_url: 'https://example.com/shoe-beta.jpg',
      buttons: [
        {
          type: 'web_url',
          url: 'https://example.com/beta',
          title: 'Buy Now',
        },
        {
          type: 'postback',
          title: 'More Colors',
          payload: 'More Colors',
        },
      ],
    });
  });
});
