import { frontendOrigin } from './accounts/accounts';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { static as serveStatic } from 'express';
import { resolve } from 'node:path';
import { backendRoot } from '../database.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  if (process.env.NODE_ENV === 'production' && !process.env.FRONTEND_ORIGIN) {
    throw new Error('FRONTEND_ORIGIN must be the exact public HTTPS origin.');
  }
  if (process.env.SERVE_FRONTEND === 'true') {
    app.setGlobalPrefix('api');
    app.use(serveStatic(resolve(backendRoot, '../frontend/dist'), {
      setHeaders(res) { res.setHeader('Cache-Control', 'no-cache'); },
    }));
  }

  app.enableCors({ origin: frontendOrigin(), credentials: true });

  await app.listen(Number(process.env.PORT || 3000), '0.0.0.0');
}
bootstrap();
