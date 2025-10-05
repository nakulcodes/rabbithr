import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '@src/db/repositories/user.repository';
import { SessionRepository } from '@src/db/repositories/session.repository';
import {
  AuthLoginRequest as LoginDto,
} from '@template/shared';
import { User } from '@src/db/entities/user.entity';
import { TokenType } from '@src/db/entities/session.entity';
import { UserStatus } from '@src/common/constants/enum';
import { TokenService, TokenPair } from './services/token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly tokenService: TokenService,
  ) { }

  async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string, deviceInfo?: string) {
    const { email, password } = loginDto;

    const user = await this.userRepository.findByEmailWithRole(email);

    if (!user) {
      throw new UnauthorizedException('Please check your email and password');
    }

    if (user.status === UserStatus.VERIFICATION_PENDING) {
      throw new UnauthorizedException('Please verify your email to activate your account');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Please contact your administrator to activate your account');
    }

    if (!user.password && user.googleId) {
      throw new UnauthorizedException('Please sign in with Google to continue');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Please check your email and password');
    }

    // Update last login
    await this.userRepository.updateLastLogin(user.id);

    // Generate JWT tokens
    const tokens = this.tokenService.generateTokenPair(user.id, user.email, user.organizationId);

    // Store refresh token in session
    const expiresAt = this.tokenService.getTokenExpiration(tokens.refreshToken) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.sessionRepository.create({
      token: tokens.refreshToken,
      userId: user.id,
      expiresAt,
      tokenType: TokenType.REFRESH,
      ...(ipAddress && { ipAddress }),
      ...(userAgent && { userAgent }),
      ...(deviceInfo && { deviceInfo }),
      isActive: true,
      loginAt: new Date(),
      lastActivityAt: new Date(),
    });

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: user,
    };
  }

  async logout(token: string): Promise<void> {
    await this.sessionRepository.deactivateSession(token);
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

  async refreshTokens(refreshToken: string): Promise<TokenPair> {
    try {
      const payload = this.tokenService.verifyRefreshToken(refreshToken);
      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }
      const session = await this.sessionRepository.findByToken(refreshToken);
      if (!session || !session.isActive || session.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      // Get user data
      const user = await this.userRepository.findUserForAuthGuard(payload.sub, payload.organizationId);
      if (!user || user.status !== UserStatus.ACTIVE) {
        throw new UnauthorizedException('User not found or inactive');
      }

      // Generate new token pair
      const newTokens = this.tokenService.generateTokenPair(user.id, user.email, user.organizationId);

      // Update session with new refresh token
      const newExpiresAt = this.tokenService.getTokenExpiration(newTokens.refreshToken) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await this.sessionRepository.update(session.id, {
        token: newTokens.refreshToken,
        expiresAt: newExpiresAt,
        lastActivityAt: new Date(),
      });

      return newTokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logoutFromRefreshToken(refreshToken: string): Promise<void> {
    await this.sessionRepository.deactivateSession(refreshToken);
  }

  async getCurrentUser(userId: string, organizationId: string): Promise<User> {
    const user = await this.userRepository.findByIdAndOrganizationId  (userId, organizationId, {
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        status: true,
        organizationId: true,
        organization: {
          id: true,
          name: true,
        },
      },
      relations: {
        organization: true,
      }
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }
}
