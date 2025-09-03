import { Service } from 'typedi';
import { ILike } from 'typeorm';

import { UserEntity } from '@/entities/user.entity';
import { UserRoleEntity } from '@/entities/user_role.entity';
import { getRoleBasedOnName } from '@/utils/role.util';
import { checkExistingUserRole } from '@/utils/user.util';

@Service()
export class UserService {
  async getUsersFilteredByName(username: string) {
    try {
      const users = await UserEntity.find({
        where: {
          username: ILike(`%${username}%`), // case-insensitive partial match
        },
        select: ['id', 'username', 'email', 'googleId', 'provider', 'isActive', 'createdAt', 'updatedAt'],
        order: { id: 'ASC' },
      });

      return users;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  async getUsers() {
    try {
      const users = await UserEntity.find({
        select: ['id', 'username', 'email', 'googleId', 'provider', 'isActive', 'createdAt', 'updatedAt'],
        relations: ['userRoles', 'userRoles.role', 'posts'],
        order: { id: 'ASC' },
      });

      return users;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  async getUserById(userId: string) {
    try {
      const user = await UserEntity.findOne({
        where: { id: userId },
        select: ['id', 'username', 'email', 'googleId', 'provider', 'isActive', 'createdAt', 'updatedAt'],
        relations: ['userRoles', 'userRoles.role'],
        order: { id: 'ASC' },
      });

      return user;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  async banUser(userId: string) {
    try {
      const user = await UserEntity.findOneOrFail({ id: userId });
      user.isActive = 0;
      const result = await UserEntity.save(user);
      return result;
    } catch (error) {
      console.error('Error banning user:', error);
      throw new Error(`Failed to ban user: ${error.message}`);
    }
  }

  async unbanUser(userId: string) {
    try {
      const user = await UserEntity.findOneOrFail({ id: userId });
      user.isActive = 1;
      const result = await UserEntity.save(user);
      return result;
    } catch (error) {
      console.error('Error banning user:', error);
      throw new Error(`Failed to ban user: ${error.message}`);
    }
  }

  async assignRoleToUser(userId: string, roleName: string) {
    try {
      const assignedRole = await getRoleBasedOnName(roleName);
      const userRoleCheck = await checkExistingUserRole(userId, assignedRole.id);

      if (userRoleCheck) {
        throw new Error(`This role ${assignedRole.name} with user ${userId} already exists`);
      }

      const user = await UserEntity.findOneOrFail({ id: userId });
      const userRole = new UserRoleEntity();
      userRole.user = user;
      userRole.role = assignedRole;
      const result = await UserRoleEntity.save(userRole);
      return result;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new Error(`Failed to fetch users: ${error.message}`);
    }
  }

  async unassignRoleToUser(userId: string, roleName: string) {
    try {
      const assignedRole = await getRoleBasedOnName(roleName);
      const userRoleCheck = await checkExistingUserRole(userId, assignedRole.id);

      if (userRoleCheck) {
        const result = await UserRoleEntity.remove(userRoleCheck);
        return result;
      }

      throw new Error(`User's role ${assignedRole.name} not found`);
    } catch (error) {
      console.error('Error unassign seller role: ', error);
      throw new Error(`Failed to unassign seller role: ${error.message}`);
    }
  }
}
