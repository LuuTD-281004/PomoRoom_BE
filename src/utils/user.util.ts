import { RoleEntity } from '@/entities/role.entity';
import { UserEntity } from '@/entities/user.entity';
import { UserRoleEntity } from '@/entities/user_role.entity';
import { UserInfo } from '@/interfaces/user-info';

export const checkExistingUserRole = async (userId: string, roleId: string) => {
  const existing = await UserRoleEntity.findOne({
    where: { userId: userId, roleId: roleId },
  });

  if (existing) {
    console.log('Role already assigned');
    return existing;
  }
  return null;
};

export const userAuthentication = async (userInfo: UserInfo) => {
  let isNewUser = false;

  const googleId = userInfo.sub;
  const email = userInfo.email;
  const name = userInfo.name;

  let user = await UserEntity.createQueryBuilder('user')
    .innerJoinAndSelect('user.userRoles', 'userRoles')
    .innerJoinAndSelect('userRoles.role', 'role')
    .where('user.googleId = :googleId', { googleId })
    .getOne();

  if (!user) {
    isNewUser = true;
    // User does not exist, create a new one
    user = new UserEntity();
    user.googleId = googleId;
    user.email = email;
    user.username = name || email.split('@')[0]; // Fallback to email prefix if name is not available
    user.provider = 'google';

    await user.save();

    // Optionally assign a default role
    const defaultRole = await RoleEntity.findOne({ where: { name: 'Buyer' } });
    if (defaultRole) {
      const userRole = new UserRoleEntity();
      userRole.userId = user.id;
      userRole.roleId = defaultRole.id;
      try {
        await userRole.save();
        user.userRoles = [userRole];
      } catch (error) {
        console.error('Error saving UserRoleEntity:', error);
        throw new Error(`Failed to assign role: ${error.message}`);
      }
    } else {
      user.userRoles = [];
      console.warn('Default role "Buyer" not found');
    }
  }

  return { user, isNewUser };
};
