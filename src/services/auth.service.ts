import { Service } from 'typedi';

import { EnvironmentConfig } from '@/config';
import { RoleEntity } from '@/entities/role.entity';
import { UserEntity } from '@/entities/user.entity';
import { userAuthentication } from '@/utils/user.util';
import { fetchGoogleUserInfo, returnUserWithTokens, verifyGoogleToken } from '@/utils/verify.util';

import { GoogleAuthResponse } from '../responses/auth.response';

@Service()
export class AuthService {
  async authenticateUser(token: string): Promise<GoogleAuthResponse> {
    let userInfo;
    let user = null;
    let isNewUser = false;

    try {
      userInfo = await verifyGoogleToken(token);
    } catch (error) {
      userInfo = await fetchGoogleUserInfo(token);
    }

    const authResponse = await userAuthentication(userInfo);
    user = authResponse.user;
    isNewUser = authResponse.isNewUser;
    if (!user) {
      throw new Error('Unauthorized');
    }

    return await returnUserWithTokens({
      user: user,
      message: isNewUser ? 'Register successfully' : 'Login successfully',
    });
  }

  async getRoleByName(roleName: string): Promise<RoleEntity | undefined> {
    const role = await RoleEntity.findOne({ where: { name: roleName } });
    return role;
  }

  async getRolesOfUser(userId: string): Promise<RoleEntity[]> {
    const user = await UserEntity.findOne({
      where: { id: userId },
      relations: ['userRoles', 'userRoles.role'],
    });

    if (!user) {
      return []; // Or throw an exception if user not found
    }

    const roles: RoleEntity[] = user.userRoles.map(userRole => userRole.role);
    return roles;
  }
}
