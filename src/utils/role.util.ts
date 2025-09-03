import { RoleEntity } from '@/entities/role.entity';

export const getRoleBasedOnName = async (roleName: string) => {
  const existing = await RoleEntity.findOne({
    where: { name: roleName },
  });

  if (existing) {
    console.log('Role notfound');
    return existing;
  }
  return null;
};
