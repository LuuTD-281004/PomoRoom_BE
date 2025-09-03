import { RoleEntity } from '@/entities/role.entity';

export async function seedRoleData() {
  try {
    const roleCount = await RoleEntity.count();
    if (roleCount > 0) {
      console.log('Role table is not empty, skipping seeding.');
      return;
    }

    const roles = ['Admin', 'Moderator', 'Seller', 'Buyer'];
    for (const name of roles) {
      const role = new RoleEntity();
      role.name = name;
      await role.save();
    }
  } catch (error) {
    console.error('Seeding failed:', error);
  }
}
