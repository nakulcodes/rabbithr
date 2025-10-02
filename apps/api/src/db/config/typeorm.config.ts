import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

export const getTypeOrmConfig = (configService: ConfigService): TypeOrmModuleOptions => {
  const isProduction = configService.get('NODE_ENV') === 'production';
  const isDevelopment = configService.get('NODE_ENV') === 'development';
  const databaseUrl = configService.get<string>(
    'DATABASE_URL',
    'postgresql://postgres:postgres@localhost:5432/sec-dev',
  );

  return {
    type: 'postgres',
    url: databaseUrl,
    autoLoadEntities: true,
    entities: [__dirname + '/../entities/**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
    synchronize: isDevelopment ? configService.get<boolean>('DB_SYNCHRONIZE', true) : false,
    migrationsRun: false,
    logging: !isProduction,
    ssl: isProduction
      ? {
          rejectUnauthorized: false,
        }
      : false,
  };
};

// Configuration for TypeORM CLI
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sec-dev',
  entities: [__dirname + '/../entities/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
  synchronize: false,
  logging: false,
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
