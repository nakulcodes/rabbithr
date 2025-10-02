import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { SessionRepository } from '@src/db/repositories/session.repository';
import { UserRepository } from '@src/db/repositories/user.repository';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { PermissionString } from '@template/shared';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionRepository: SessionRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromCookie(request);

    if (!token) {
      throw new UnauthorizedException('Authentication token not found');
    }

    try {
      const session = await this.sessionRepository.findByToken(token);

      if (!session) {
        throw new UnauthorizedException('Invalid or expired session');
      }

      if (session.expiresAt < new Date()) {
        await this.sessionRepository.deactivateSession(token);
        throw new UnauthorizedException('Session expired');
      }

      const user = await this.userRepository.findByIdWithRelations(session.userId);

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Attach user and permissions to request
      const currentUser: CurrentUser = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        isSuperAdmin: user.isSuperAdmin,
        roleId: user.roleId,
        role: {
          id: user.role?.id,
          name: user.role?.name,
          permissions: user.role?.permissions || [],
        },
        permissions: (user.role?.permissions || []) as unknown as PermissionString[], // Cast to PermissionString[] - already validated in DB
      };
      request['user'] = currentUser;
      request['sessionToken'] = token;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Authentication failed');
    }
  }

  private extractTokenFromCookie(request: Request): string | null {
    // First try to get token from Authorization header (Bearer token)
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Fallback to cookie-based auth
    const cookies = request.cookies;
    return cookies?.['auth-token'] || null;
  }
}
