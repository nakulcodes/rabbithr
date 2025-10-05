import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtConfig } from '@src/config/configuration';

export interface JwtPayload {
  sub: string; // user id
  email: string;
  organizationId: string;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class TokenService {
  private readonly jwtConfig: JwtConfig;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.jwtConfig = this.configService.get<JwtConfig>('jwt')!;
  }

  /**
   * Generate access and refresh token pair
   */
  generateTokenPair(userId: string, email: string, organizationId: string): TokenPair {
    const accessToken = this.generateAccessToken(userId, email, organizationId);
    const refreshToken = this.generateRefreshToken(userId, email, organizationId);

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * Generate access token (short-lived)
   */
  generateAccessToken(userId: string, email: string, organizationId: string): string {
    const payload: JwtPayload = {
      sub: userId,
      email,
      organizationId,
      type: 'access',
    };

    return this.jwtService.sign(payload, {
      secret: this.jwtConfig.secret,
      expiresIn: this.jwtConfig.accessTokenExpiresIn,
    });
  }

  /**
   * Generate refresh token (long-lived)
   */
  generateRefreshToken(userId: string, email: string, organizationId: string): string {
    const payload: JwtPayload = {
      sub: userId,
      email,
      organizationId,
      type: 'refresh',
    };

    return this.jwtService.sign(payload, {
      secret: this.jwtConfig.refreshTokenSecret,
      expiresIn: this.jwtConfig.refreshTokenExpiresIn,
    });
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token: string): JwtPayload {
    return this.jwtService.verify(token, {
      secret: this.jwtConfig.secret,
    });
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token: string): JwtPayload {
    return this.jwtService.verify(token, {
      secret: this.jwtConfig.refreshTokenSecret,
    });
  }

  /**
   * Decode token without verification (for debugging)
   */
  decodeToken(token: string): JwtPayload | null {
    try {
      return this.jwtService.decode(token) as JwtPayload;
    } catch {
      return null;
    }
  }

  /**
   * Get token expiration time
   */
  getTokenExpiration(token: string): Date | null {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) {
      return null;
    }
    return new Date(decoded.exp * 1000);
  }
}