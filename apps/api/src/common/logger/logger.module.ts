import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { Configuration } from '../../config/configuration';

@Module({
  imports: [
    WinstonModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<Configuration>) => {
        const logLevel = configService.get('app.logLevel', { infer: true });
        const nodeEnv = configService.get('app.nodeEnv', { infer: true });

        const formats = [
          winston.format.timestamp(),
          winston.format.errors({ stack: true }),
          winston.format.json(),
        ];

        if (nodeEnv === 'development') {
          formats.push(winston.format.colorize(), winston.format.simple());
        }

        return {
          level: logLevel || 'info',
          format: winston.format.combine(...formats),
          defaultMeta: { service: 'template-api' },
          transports: [
            new winston.transports.Console({
              format:
                nodeEnv === 'production'
                  ? winston.format.json()
                  : winston.format.combine(winston.format.colorize(), winston.format.simple()),
            }),
            // Add file transport for production
            ...(nodeEnv === 'production'
              ? [
                  new winston.transports.File({
                    filename: 'logs/error.log',
                    level: 'error',
                    maxsize: 5242880, // 5MB
                    maxFiles: 5,
                  }),
                  new winston.transports.File({
                    filename: 'logs/combined.log',
                    maxsize: 5242880, // 5MB
                    maxFiles: 5,
                  }),
                ]
              : []),
          ],
        };
      },
    }),
  ],
  exports: [WinstonModule],
})
export class LoggerModule {}
