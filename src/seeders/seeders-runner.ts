import { getConnection } from 'typeorm';

import { seedCategoryData } from './category.seeder';
import { seedRoleData } from './role.seeder';

export async function seedersRunner() {
  try {
    const connection = getConnection('default');
    if (!connection.isConnected) {
      throw new Error('Database connection is not established');
    }
    await seedCategoryData();
    await seedRoleData();
  } catch (error) {
    console.error('Seeding failed:', error);
  }
}
