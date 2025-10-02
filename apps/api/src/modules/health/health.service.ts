import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Configuration } from '@src/config/configuration';

export interface HealthStatus {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  services: {
    database: 'up' | 'down';
    redis: 'up' | 'down';
  };
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);
  private readonly startTime = Date.now();

  constructor(private readonly configService: ConfigService<Configuration>) {}

  async getHealth(): Promise<HealthStatus> {
    const nodeEnv = this.configService.get('app.nodeEnv', { infer: true });

    const status: HealthStatus = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      version: process.env.npm_package_version || '1.0.0',
      environment: nodeEnv || 'unknown',
      services: {
        database: await this.checkDatabase(),
        redis: await this.checkRedis(),
      },
    };

    if (status.services.database === 'down' || status.services.redis === 'down') {
      status.status = 'error';
    }

    return status;
  }

  async getReadiness(): Promise<{ status: string }> {
    const health = await this.getHealth();
    return {
      status:
        health.services.database === 'up' && health.services.redis === 'up' ? 'ready' : 'not ready',
    };
  }

  getLiveness(): { status: string } {
    return { status: 'alive' };
  }

  private async checkDatabase(): Promise<'up' | 'down'> {
    try {
      // TODO: Implement actual database health check with a real query
      // For now, simulate a simple check
      if (!process.env.DATABASE_URL) {
        throw new Error('Database URL not configured');
      }
      return 'up';
    } catch (error) {
      this.logger.error('Database health check failed', error);
      return 'down';
    }
  }

  private async checkRedis(): Promise<'up' | 'down'> {
    try {
      // TODO: Implement actual Redis health check with a ping command
      // For now, simulate a simple check
      if (!process.env.REDIS_URL) {
        throw new Error('Redis URL not configured');
      }
      return 'up';
    } catch (error) {
      this.logger.error('Redis health check failed', error);
      return 'down';
    }
  }
}
