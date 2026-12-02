import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { AccountsService, SessionGuard } from '../src/accounts/accounts';
import { PrivacyController, PrivacyInboxController, PrivacyService } from '../src/accounts/privacy';

describe('privacy request access (isolated HTTP)', () => {
  let app: INestApplication;
  const previous = process.env.SERVE_FRONTEND;
  const query = jest.fn().mockResolvedValue([]);
  const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
  const id = 'a4d5aafe-5c7e-41b1-b53b-220f8ad183ea';
  beforeAll(async () => {
    process.env.SERVE_FRONTEND = 'true';
    const module = await Test.createTestingModule({
      controllers: [PrivacyController, PrivacyInboxController],
      providers: [PrivacyService, { provide: DataSource, useValue: { query } },
        { provide: AccountsService, useValue: { current: jest.fn(async req => req.headers['x-test-role'] ? { id: 1, role: req.headers['x-test-role'] } : null) } },
        { provide: APP_GUARD, useClass: SessionGuard }],
    }).compile();
    app = module.createNestApplication(); app.setGlobalPrefix('api'); await app.init();
  });
  afterAll(async () => {
    await app?.close();
    if (previous === undefined) delete process.env.SERVE_FRONTEND; else process.env.SERVE_FRONTEND = previous;
  });
  beforeEach(() => query.mockClear());
  it('accepts a request without login and returns only a receipt', async () => {
    const result = await request(app.getHttpServer()).post('/api/privacy/requests').set('Origin', origin)
      .send({ email: 'test@example.com', message: 'Please provide my data.' }).expect(201).expect('Cache-Control', 'no-store');
    expect(Object.keys(result.body)).toEqual(['id']);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('INSERT'), [result.body.id, 'test@example.com', 'Please provide my data.']);
  });
  it('rejects invalid input and extra fields without storing them', async () => {
    await request(app.getHttpServer()).post('/api/privacy/requests').set('Origin', origin)
      .send({ email: 'invalid', message: '', role: 'admin' }).expect(400);
    expect(query).not.toHaveBeenCalled();
  });
  it('rejects requests from a different origin', async () => {
    await request(app.getHttpServer()).post('/api/privacy/requests').set('Origin', 'https://other.example')
      .send({ email: 'test@example.com', message: 'test' }).expect(403);
    expect(query).not.toHaveBeenCalled();
  });
  it('does not expose the inbox without login', async () => {
    await request(app.getHttpServer()).get('/api/account/privacy-requests').expect(401);
    expect(query).not.toHaveBeenCalled();
  });
  it('denies reading and deleting messages to ordinary accounts', async () => {
    await request(app.getHttpServer()).get('/api/account/privacy-requests').set('x-test-role', 'user').expect(403);
    await request(app.getHttpServer()).delete('/api/account/privacy-requests/' + id).set('x-test-role', 'user').set('Origin', origin).expect(403);
    expect(query).not.toHaveBeenCalled();
  });
  it('allows admins to read and delete requests', async () => {
    await request(app.getHttpServer()).get('/api/account/privacy-requests').set('x-test-role', 'admin').expect(200).expect('Cache-Control', 'no-store');
    await request(app.getHttpServer()).delete('/api/account/privacy-requests/' + id).set('x-test-role', 'admin').set('Origin', origin).expect(200);
    expect(query).toHaveBeenCalledWith(expect.stringContaining('DELETE'), [id]);
  });
  it('limits repeated public submissions', async () => {
    let status = 0;
    for (let i = 0; i < 6; i++) status = (await request(app.getHttpServer()).post('/api/privacy/requests').set('Origin', origin)
      .send({ email: 'test@example.com', message: 'test' })).status;
    expect(status).toBe(429);
  });
});
