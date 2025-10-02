import 'reflect-metadata';
import 'dotenv/config';

import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import { AppModule } from '@src/app.module';
import { Configuration } from '@src/config/configuration';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  try {
    logger.log('Creating NestJS application...');
    const app = await NestFactory.create(AppModule);

    // Use Winston logger
    logger.log('Setting up Winston logger...');
    app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

    const configService = app.get<ConfigService<Configuration>>(ConfigService);

    const port = configService.get('app.port', { infer: true }) || 5000;
    const nodeEnv = configService.get('app.nodeEnv', { infer: true });
    const corsOrigin = configService.get('app.corsOrigin', { infer: true });
    const apiPrefix = configService.get('app.apiPrefix', { infer: true });

    logger.log(`Configuration loaded - Port: ${port}, Environment: ${nodeEnv}`);

    // Cookie parser middleware
    app.use(cookieParser());

    // Security middleware
    app.use(
      helmet({
        crossOriginEmbedderPolicy: false,
        contentSecurityPolicy: {
          directives: {
            imgSrc: [`'self'`, 'data:', 'validator.swagger.io'],
            scriptSrc: [`'self'`],
            manifestSrc: [`'self'`],
            frameSrc: [`'self'`],
          },
        },
      }),
    );

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        disableErrorMessages: nodeEnv === 'production',
      }),
    );

    // CORS configuration
    app.enableCors({
      origin: corsOrigin,
      credentials: true,
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    });

    // Set global prefix
    if (apiPrefix) {
      app.setGlobalPrefix(apiPrefix);
    }

    // Swagger API documentation
    if (nodeEnv !== 'production') {
      const config = new DocumentBuilder()
        .setTitle('RabbitHR ATS API')
        .setVersion('1.0.0')
        .addCookieAuth(
          'auth-token',
          {
            type: 'http',
            in: 'Cookie',
            scheme: 'Bearer',
          },
          'auth-token',
        )
        .build();

      const document = SwaggerModule.createDocument(app, config);
      SwaggerModule.setup('docs', app, document, {
        swaggerOptions: {
          persistAuthorization: true,
          tagsSorter: 'alpha',
          operationsSorter: 'alpha',
          docExpansion: 'none',
          filter: true,
          showRequestHeaders: true,
          tryItOutEnabled: true,
          requestInterceptor: (request: Record<string, unknown>) => {
            // Ensure credentials are included for cookie-based auth
            request.credentials = 'include';
            return request;
          },
        },
        customJs: [
          'https://unpkg.com/swagger-ui-dist@4.15.5/swagger-ui-bundle.js',
          'https://unpkg.com/swagger-ui-dist@4.15.5/swagger-ui-standalone-preset.js',
        ],
      });

      logger.log(`📚 API Documentation available at: http://localhost:${port}/docs`);
    }

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.log('SIGTERM received, shutting down gracefully');
      await app.close();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.log('SIGINT received, shutting down gracefully');
      await app.close();
      process.exit(0);
    });

    await app.listen(port, '0.0.0.0');
    logger.log(`🚀 Application is running on: http://localhost:${port}${apiPrefix || ''}`);
    logger.log(`🌍 Environment: ${nodeEnv}`);
  } catch (error) {
    logger.error('Error during bootstrap:', error);
    throw error;
  }
}

bootstrap().catch((error) => {
  const logger = new Logger('Bootstrap');
  logger.error('Failed to start application:', error);
  logger.error('Error details:', error.message);
  logger.error('Stack trace:', error.stack);
  process.exit(1);
});
