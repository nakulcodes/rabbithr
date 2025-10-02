import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { PermissionString } from '@template/shared';

export interface CurrentUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: string;
  isSuperAdmin: boolean;
  roleId: string | null;
  role: {
    id: string | undefined;
    name: string | undefined;
    permissions: string[];
  };
  permissions: PermissionString[];
}

export const GetCurrentUser = createParamDecorator(
  (data: keyof CurrentUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    return data ? user?.[data] : user;
  },
);
