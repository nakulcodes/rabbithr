import { DataSource } from 'typeorm';
import { seedDatabase } from './seed';

/**
 * Main seeder function - single comprehensive seeder
 */
export async function runAllSeeders(dataSource: DataSource): Promise<void> {
  await seedDatabase(dataSource);
}

/**
 * Export the main seeder
 */
export { seedDatabase } from './seed';
