import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE, APP_INTERCEPTOR, APP_GUARD, APP_FILTER } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigService } from '@nestjs/config';
import { AppConfigModule } from '@src/config/configuration.module';
import { LoggerModule } from '@src/common/logger/logger.module';
import { LoggingInterceptor } from '@src/common/interceptors/logging.interceptor';
import { GlobalExceptionFilter } from '@src/common/filters/global-exception.filter';
import { HealthModule } from '@src/modules/health/health.module';
import { Configuration } from '@src/config/configuration';
import { DatabaseModule } from '@src/db/database.module';
import { AuthModule } from '@src/modules/auth/auth.module';
import { UserModule } from '@src/modules/user/user.module';
import { RoleModule } from '@src/modules/role/role.module';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    ScheduleModule.forRoot(),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<Configuration>) => [
        {
          name: 'short',
          ttl: configService.get('app.rateLimitWindowMs', { infer: true }) || 60000,
          limit: configService.get('app.rateLimitMaxRequests', { infer: true }) || 10,
        },
        {
          name: 'medium',
          ttl: 900000, // 15 minutes
          limit: 100,
        },
        {
          name: 'long',
          ttl: 3600000, // 1 hour
          limit: 1000,
        },
      ],
    }),
    LoggerModule,
    HealthModule,
    AuthModule,
    UserModule,
    RoleModule
  ],
  controllers: [],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
