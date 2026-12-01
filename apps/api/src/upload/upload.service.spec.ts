import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { UploadService } from './upload.service';

describe('UploadService (Cloudflare R2)', () => {
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: vi.fn(),
      },
    };
    delete process.env.R2_ACCOUNT_ID;
    delete process.env.R2_ACCESS_KEY_ID;
    delete process.env.R2_SECRET_ACCESS_KEY;
  });

  it('rejects upload when file is missing', async () => {
    const service = new UploadService(prismaMock);
    await expect(service.uploadFile(null as any, 'media')).rejects.toThrow(BadRequestException);
  });

  it('rejects upload for unsupported folder', async () => {
    const service = new UploadService(prismaMock);
    const mockFile: any = { originalname: 'test.png', mimetype: 'image/png', size: 1024, buffer: Buffer.from('') };
    await expect(service.uploadFile(mockFile, 'forbidden-folder')).rejects.toThrow(BadRequestException);
  });

  it('rejects upload for unsupported file extension', async () => {
    const service = new UploadService(prismaMock);
    const mockFile: any = { originalname: 'malicious.exe', mimetype: 'application/x-msdownload', size: 1024, buffer: Buffer.from('') };
    await expect(service.uploadFile(mockFile, 'media')).rejects.toThrow(BadRequestException);
  });

  it('throws error when Cloudflare R2 credentials are not configured', async () => {
    const service = new UploadService(prismaMock);
    const mockFile: any = { originalname: 'avatar.png', mimetype: 'image/png', size: 1024, buffer: Buffer.from('') };
    await expect(service.uploadFile(mockFile, 'media')).rejects.toThrow(InternalServerErrorException);
  });

  it('successfully uploads to Cloudflare R2 when credentials are set', async () => {
    process.env.R2_ACCOUNT_ID = 'test-account-id';
    process.env.R2_ACCESS_KEY_ID = 'test-key-id';
    process.env.R2_SECRET_ACCESS_KEY = 'test-secret';
    process.env.R2_BUCKET_NAME = 'instance-media';
    process.env.R2_PUBLIC_URL = 'https://pub-demo.r2.dev';

    const service = new UploadService(prismaMock);
    const sendMock = vi.fn().mockResolvedValue({});
    (service as any).s3Client = { send: sendMock };

    const mockFile: any = {
      originalname: 'logo.png',
      mimetype: 'image/png',
      size: 2048,
      buffer: Buffer.from('test-image-data'),
    };

    const result = await service.uploadFile(mockFile, 'company-assets', 'Acme Corp');

    expect(sendMock).toHaveBeenCalledTimes(1);
    expect(result.url).toContain('https://pub-demo.r2.dev/company-assets/acme-corp/');
    expect(result.url).toMatch(/\.png$/);
    expect(result.folder).toBe('company-assets');
  });
});

