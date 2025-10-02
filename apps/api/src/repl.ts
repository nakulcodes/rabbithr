import { repl } from '@nestjs/core';
import { Logger } from '@nestjs/common';

import { AppModule } from '@src/app.module';

async function bootstrap() {
  await repl(AppModule);
}

bootstrap().catch((error) => {
  const logger = new Logger('REPL');
  logger.error('Failed to start REPL:', error);
  process.exit(1);
});
