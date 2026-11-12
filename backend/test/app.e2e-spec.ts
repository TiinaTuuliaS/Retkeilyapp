import { Test } from '@nestjs/testing';
import { Controller, Get, INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { AppController } from '../src/app.controller';
import { AccountsService, AuthController, SessionGuard } from '../src/accounts/accounts';

@Controller('account')
class PrivateProbe {
  @Get()
  profile() { return { private: true }; }
}

// Isolated HTTP tests: no real database, accounts or observations are changed.
describe('Railway API routes (HTTP)', () => {
  let app: INestApplication;
  const previous = process.env.SERVE_FRONTEND;
  const database = { query: jest.fn().mockResolvedValue([{ value: 1 }]) };
  const accounts = {
    current: jest.fn().mockResolvedValue(null),
    login: jest.fn().mockResolvedValue({ id: 7 }),
  };

  beforeAll(async () => {
    process.env.SERVE_FRONTEND = 'true';
    const module = await Test.createTestingModule({
      controllers: [AppController, AuthController, PrivateProbe],
      providers: [
        { provide: DataSource, useValue: database },
        { provide: AccountsService, useValue: accounts },
        { provide: APP_GUARD, useClass: SessionGuard },
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    if (previous === undefined) delete process.env.SERVE_FRONTEND;
    else process.env.SERVE_FRONTEND = previous;
  });

  it('exposes the database readiness check under /api', async () => {
    await request(app.getHttpServer()).get('/api/health').expect(200).expect({ status: 'ok' });
    expect(database.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('rejects private reads without a session and prevents caching', async () => {
    await request(app.getHttpServer()).get('/api/account')
      .expect(401).expect('Cache-Control', 'no-store');
  });

  it('allows login from the configured frontend without an existing session', async () => {
    await request(app.getHttpServer()).post('/api/auth/login')
      .set('Origin', process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
      .send({ email: 'test@example.com', password: 'not-a-real-password' })
      .expect(201).expect('Cache-Control', 'no-store').expect({ id: 7 });
    expect(accounts.login).toHaveBeenCalledTimes(1);
  });

  it('rejects writes from another origin before login is called', async () => {
    await request(app.getHttpServer()).post('/api/auth/login')
      .set('Origin', 'https://other.example').send({}).expect(403);
    expect(accounts.login).toHaveBeenCalledTimes(1);
  });
});
