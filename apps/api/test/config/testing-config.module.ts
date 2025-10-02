import { ConfigModule } from '@nestjs/config';

import { coerce, object } from 'zod';

import config from '@src/config/configuration';

const configValidationSchema = object({
  DB_DATABASE: coerce.string().default('template_test'),
  DB_HOST: coerce.string().default('localhost'),
  DB_PORT: coerce.number().default(15432),
  DB_USER: coerce.string().default('postgres'),
  DB_PASSWORD: coerce.string().default('postgres'),
});

export const TestingConfigModule = ConfigModule.forRoot({
  cache: true,
  isGlobal: true,
  load: [config],
  validate: (config: Record<string, unknown>) => configValidationSchema.parse(config),
  envFilePath: './config.ts',
});
