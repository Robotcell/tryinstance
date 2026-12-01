import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sanitizeDmOutput, extractAllowedUrlsFromAssets } from '@instance/ai-connectors';
import { InstagramService } from './instagram.service';

describe('AI Agent Edge Cases & Permutation Combinations', () => {
  describe('Zero-Hallucination Asset & Link Governance', () => {
    const authorizedAssets = {
      videos: [
        { id: 'v1', title: 'Product A Demo', url: 'https://cdn.tryinstance.vercel.app/videos/product-a-demo.mp4' },
      ],
      paymentLinks: [
        { id: 'p1', title: 'Product A Checkout', url: 'https://buy.stripe.com/product-a', price: '$99' },
        { id: 'p2', title: 'Product B Enterprise', url: 'https://buy.stripe.com/product-b', price: '$499' },
      ],
      bookingCalendars: [
        { id: 'b1', title: '1-on-1 Consultation', url: 'https://cal.com/instance/strategy' },
      ],
      testimonials: [
        { id: 't1', author: 'Sarah K.', url: 'https://tryinstance.vercel.app/proof/sarah-k' },
      ],
    };

    const objectionPlaybook = {
      items: [
        {
          question: 'Is it too expensive?',
          answer: 'We offer flexible terms and a 14-day ROI guarantee.',
          assetUrl: 'https://tryinstance.vercel.app/roi-guarantee',
        },
      ],
    };

    it('extracts all verified URLs from complex assets and objection playbooks', () => {
      const allowed = extractAllowedUrlsFromAssets(authorizedAssets, objectionPlaybook);

      expect(allowed).toContain('https://cdn.tryinstance.vercel.app/videos/product-a-demo.mp4');
      expect(allowed).toContain('https://buy.stripe.com/product-a');
      expect(allowed).toContain('https://buy.stripe.com/product-b');
      expect(allowed).toContain('https://cal.com/instance/strategy');
      expect(allowed).toContain('https://tryinstance.vercel.app/proof/sarah-k');
      expect(allowed).toContain('https://tryinstance.vercel.app/roi-guarantee');
    });

    it('Permutation 1: Preserves authorized payment link when requested', () => {
      const allowed = extractAllowedUrlsFromAssets(authorizedAssets, objectionPlaybook);
      const rawAiReply = 'Here is the payment link for Product A: https://buy.stripe.com/product-a. Let me know if you need anything!';
      const sanitized = sanitizeDmOutput(rawAiReply, { allowedUrls: allowed });

      expect(sanitized).toContain('https://buy.stripe.com/product-a');
    });

    it('Permutation 2: Strips fabricated payment links when no authorized payment link exists', () => {
      const allowed = ['https://cal.com/instance/strategy']; // No payment link in allowed assets
      const rawAiReply = 'Sure! Here is the checkout link: https://buy.stripe.com/fake-checkout-1234. Let me know once paid!';
      const sanitized = sanitizeDmOutput(rawAiReply, { allowedUrls: allowed });

      expect(sanitized).not.toContain('https://buy.stripe.com/fake-checkout-1234');
    });

    it('Permutation 3: Preserves authorized demo video URL and strips fake YouTube/Loom links', () => {
      const allowed = ['https://cdn.tryinstance.vercel.app/videos/product-a-demo.mp4'];
      const rawAiReply = 'You can watch our walkthrough here: https://cdn.tryinstance.vercel.app/videos/product-a-demo.mp4 or on YouTube https://youtube.com/watch?v=fake999';
      const sanitized = sanitizeDmOutput(rawAiReply, { allowedUrls: allowed });

      expect(sanitized).toContain('https://cdn.tryinstance.vercel.app/videos/product-a-demo.mp4');
      expect(sanitized).not.toContain('https://youtube.com/watch?v=fake999');
    });

    it('Permutation 4: Strips fabricated Calendly/scheduling links when no booking calendar exists', () => {
      const allowed: string[] = []; // No assets configured
      const rawAiReply = 'Let us hop on a call! Book here: https://calendly.com/fake-closer/15min';
      const sanitized = sanitizeDmOutput(rawAiReply, { allowedUrls: allowed });

      expect(sanitized).not.toContain('https://calendly.com/fake-closer/15min');
    });

    it('Permutation 5: Strips markdown asterisks, bolding, hashes, and robotic preambles', () => {
      const rawAiReply = 'Certainly! **Great news**: Here is the plan.\n- Step 1: Click the link\n- Step 2: Enjoy!';
      const sanitized = sanitizeDmOutput(rawAiReply);

      expect(sanitized).not.toContain('Certainly!');
      expect(sanitized).not.toContain('**');
      expect(sanitized).not.toContain('- Step 1');
      expect(sanitized).toContain('Great news: Here is the plan.');
      expect(sanitized).toContain('Step 1: Click the link');
    });
  });

  describe('formatRichMediaAssetsForAi', () => {
    it('produces strict anti-hallucination instructions when assets are empty', () => {
      const service = new InstagramService({} as any, null as any);
      const result = (service as any).formatRichMediaAssetsForAi({});

      expect(result.allowedUrls).toHaveLength(0);
      expect(result.text).toContain('STRICT ZERO-HALLUCINATION ENFORCEMENT');
      expect(result.text).toContain('No authorized URLs');
      expect(result.text).toContain('strictly forbidden');
    });

    it('formats multiple products, checkout links, and calendars with exact URLs', () => {
      const service = new InstagramService({} as any, null as any);
      const assets = {
        videos: [{ title: 'Course Walkthrough', url: 'https://cdn.tryinstance.vercel.app/course.mp4' }],
        paymentLinks: [
          { title: 'Starter Tier', url: 'https://buy.stripe.com/starter', price: '$49' },
          { title: 'Pro Tier', url: 'https://buy.stripe.com/pro', price: '$149' },
        ],
        bookingCalendars: [{ title: 'VIP Strategy', url: 'https://cal.com/vip' }],
      };

      const result = (service as any).formatRichMediaAssetsForAi(assets);

      expect(result.allowedUrls).toContain('https://cdn.tryinstance.vercel.app/course.mp4');
      expect(result.allowedUrls).toContain('https://buy.stripe.com/starter');
      expect(result.allowedUrls).toContain('https://buy.stripe.com/pro');
      expect(result.allowedUrls).toContain('https://cal.com/vip');
      expect(result.text).toContain('Starter Tier');
      expect(result.text).toContain('Pro Tier');
      expect(result.text).toContain('VIP Strategy');
    });
  });

  describe('processEchoMessagingEvent', () => {
    it('pauses AI and cancels pending follow-ups when operator messages from phone app', async () => {
      let convUpdated = false;
      let followUpCancelled = false;
      let msgCreated = false;

      const mockPrisma = {
        instagramAccount: {
          findFirst: async () => ({ id: 'acc_1', instagramUserId: 'business_id', username: 'mybrand' }),
        },
        conversation: {
          findFirst: async () => ({ id: 'conv_123', participantId: 'prospect_id' }),
          update: async (args: any) => {
            if (args.data?.isAiActive === false) convUpdated = true;
            return { id: 'conv_123' };
          },
        },
        pendingFollowUp: {
          updateMany: async (args: any) => {
            if (args.data?.status === 'CANCELLED') followUpCancelled = true;
            return { count: 1 };
          },
        },
        message: {
          create: async () => {
            msgCreated = true;
            return { id: 'msg_1' };
          },
        },
      };

      const service = new InstagramService(mockPrisma as any, null as any);
      await (service as any).processEchoMessagingEvent({
        sender: { id: 'business_id' },
        recipient: { id: 'prospect_id' },
        message: { mid: 'mid_echo_test', text: 'Hello from iPhone!' },
      });

      expect(convUpdated).toBe(true);
      expect(followUpCancelled).toBe(true);
      expect(msgCreated).toBe(true);
    });
  });
});

