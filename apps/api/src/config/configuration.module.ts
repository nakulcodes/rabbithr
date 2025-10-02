import { ConfigModule } from '@nestjs/config';
import configuration from './configuration';
import { envValidationSchema } from './env.validation';

export const AppConfigModule = ConfigModule.forRoot({
  isGlobal: true,
  cache: true,
  envFilePath: ['.env', '../.env', '../../.env'],
  load: [configuration],
  validationSchema: envValidationSchema,
  validationOptions: {
    allowUnknown: true,
    abortEarly: true,
  },
});
