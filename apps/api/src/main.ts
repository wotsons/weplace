import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { loadEnv } from './config/env';

async function bootstrap(): Promise<void> {
  // Valida o ambiente antes de subir qualquer coisa: falha cedo e com mensagem clara.
  const env = loadEnv();

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ trustProxy: env.TRUST_PROXY }),
    { bufferLogs: true },
  );
  await configureApp(app);
  await app.listen(env.PORT, '0.0.0.0');
}

void bootstrap();
