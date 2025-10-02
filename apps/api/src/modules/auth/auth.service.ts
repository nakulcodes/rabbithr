import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UserRepository } from '@src/db/repositories/user.repository';
import { SessionRepository } from '@src/db/repositories/session.repository';
import {
  AuthLoginRequest as LoginDto,
  getAllPermissions,
  type PermissionString,
  type UserWithPermissions,
} from '@template/shared';
import { User } from '@src/db/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string) {
    const { email, password } = loginDto;

    const user = await this.userRepository.findByEmailWithRole(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    await this.userRepository.updateLastLogin(user.id);

    // Create session
    const token = this.generateSessionToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    const session = await this.sessionRepository.create({
      token,
      userId: user.id,
      expiresAt,
      ...(ipAddress && { ipAddress }),
      ...(userAgent && { userAgent }),
      isActive: true,
    });

    return {
      token: session.token,
      user: this.sanitizeUser(user),
    };
  }

  async logout(token: string): Promise<void> {
    await this.sessionRepository.deactivateSession(token);
  }

  async getCurrentUser(userId: string): Promise<UserWithPermissions> {
    const user = await this.userRepository.findByIdWithRelations(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.sanitizeUser(user);
  }

  async validateSession(token: string): Promise<User | null> {
    const session = await this.sessionRepository.findByToken(token);

    if (!session || !session.isActive) {
      return null;
    }

    if (session.expiresAt < new Date()) {
      await this.sessionRepository.deactivateSession(token);
      return null;
    }

    return session.user;
  }

  async refreshUserSession(userId: string, oldToken: string): Promise<string> {
    // Deactivate old session
    await this.sessionRepository.deactivateSession(oldToken);

    // Generate new token
    const newToken = this.generateSessionToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    // Create new session
    await this.sessionRepository.create({
      token: newToken,
      userId,
      expiresAt,
      isActive: true,
    });

    return newToken;
  }

  private generateSessionToken(): string {
    return `${uuidv4()}-${uuidv4()}`;
  }

  private sanitizeUser(user: User): UserWithPermissions {
    const { password: _password, ...sanitized } = user;

    // Get permissions from role or use all permissions for super admin
    let permissions: PermissionString[] = (user.role?.permissions as PermissionString[]) || [];

    if (user.isSuperAdmin) {
      // Super admins get all available permissions
      permissions = getAllPermissions();
    }

    return {
      ...sanitized,
      permissions,
    } as UserWithPermissions;
  }
}
