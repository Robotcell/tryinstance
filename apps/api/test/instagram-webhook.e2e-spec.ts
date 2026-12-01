import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { INestApplication } from '@nestjs/common';
import * as crypto from 'crypto';
import request from 'supertest';
import { createE2eApp } from './e2e-helper';

describe('Instagram Webhook Ingestion (E2E)', () => {
  let app: INestApplication;
  const origEnv = { ...process.env };

  beforeAll(async () => {
    const ctx = await createE2eApp();
    app = ctx.app;
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('verifies hub.challenge on GET /api/webhooks/instagram and rejects bad tokens', async () => {
    process.env.META_WEBHOOK_VERIFY_TOKEN = 'secret_verify_tok';

    const ok = await request(app.getHttpServer())
      .get('/api/webhooks/instagram')
      .query({ 'hub.mode': 'subscribe', 'hub.verify_token': 'secret_verify_tok', 'hub.challenge': 'chal_123' });
    expect(ok.status).toBe(200);
    expect(ok.text).toBe('chal_123');

    const bad = await request(app.getHttpServer())
      .get('/api/webhooks/instagram')
      .query({ 'hub.mode': 'subscribe', 'hub.verify_token': 'wrong', 'hub.challenge': 'chal_123' });
    expect(bad.status).toBe(403);
  });

  it('enforces HMAC-SHA256 x-hub-signature-256 on POST /api/webhooks/instagram in production', async () => {
    process.env.NODE_ENV = 'production';
    process.env.INSTAGRAM_APP_SECRET = 'meta_app_secret_123';

    const payload = JSON.stringify({ object: 'instagram', entry: [] });
    const validSig =
      'sha256=' +
      crypto.createHmac('sha256', 'meta_app_secret_123').update(payload).digest('hex');

    const rejected = await request(app.getHttpServer())
      .post('/api/webhooks/instagram')
      .set('Content-Type', 'application/json')
      .set('x-hub-signature-256', 'sha256=deadbeef')
      .send(payload);
    expect(rejected.status).toBe(401);

    const accepted = await request(app.getHttpServer())
      .post('/api/webhooks/instagram')
      .set('Content-Type', 'application/json')
      .set('x-hub-signature-256', validSig)
      .send(payload);
    expect(accepted.status).toBe(201);
    expect(accepted.body).toEqual({ status: 'ok' });
  });
});
