import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { ENV } from './config/config.module';
import type { Env } from './config/env';

/** Configuração comum à aplicação real e aos testes e2e. */
export async function configureApp(app: NestFastifyApplication): Promise<void> {
  const env = app.get<Env>(ENV);

  app.useLogger(app.get(Logger));
  await app.register(cookie);
  await app.register(helmet, {
    // A página do Swagger usa scripts inline.
    contentSecurityPolicy: env.NODE_ENV === 'production' ? undefined : false,
  });
  app.enableCors({ origin: env.CORS_ORIGINS, credentials: true });
  app.enableShutdownHooks();

  if (env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('WePlace API')
      .setDescription('API do WePlace: autenticação própria, usuários e anúncios.')
      .setVersion('0.1.0')
      .addBearerAuth()
      .build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
  }
}
