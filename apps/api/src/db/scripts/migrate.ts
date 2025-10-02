import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../config/typeorm.config';

config();

async function runMigrations() {
  const dataSource = new DataSource(dataSourceOptions);

  try {
    await dataSource.initialize();
    console.log('🚀 Data Source has been initialized for migrations!');

    console.log('🔄 Running pending migrations...');
    const migrations = await dataSource.runMigrations();

    if (migrations.length === 0) {
      console.log('✅ No pending migrations found');
    } else {
      console.log(`✅ Successfully ran ${migrations.length} migrations:`);
      migrations.forEach((migration) => {
        console.log(`  - ${migration.name}`);
      });
    }
  } catch (error) {
    console.error('❌ Error during migration:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

runMigrations();
