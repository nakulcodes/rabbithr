import { Injectable, ExecutionContext, Global } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';

@Global()
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private readonly reflector: Reflector,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // Use Passport JWT strategy for Bearer token authentication
    const result = await super.canActivate(context);

    if (result) {
      const request = context.switchToHttp().getRequest<Request>();
      // Transform user object to CurrentUser format for consistency
      const user = request.user as any;
      const currentUser: CurrentUser = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      };
      request['user'] = currentUser;
    }

    return result as boolean;
  }
}
