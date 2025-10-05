import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../services/token.service';
import { User } from '@src/db/entities/user.entity';
import { UserRepository } from '@src/db/repositories/user.repository';
import { UserStatus } from '@src/common/constants/enum';
import { JwtConfig } from '@src/config/configuration';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly userRepository: UserRepository,
  ) {
    const jwtConfig = configService.get<JwtConfig>('jwt')!;
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtConfig.secret,
      passReqToCallback: false,
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    // Verify that this is an access token
    if (payload.type !== 'access') {
      throw new UnauthorizedException('Invalid token type');
    }

    // Find the user and verify they exist and are active
    const user = await this.userRepository.findUserForAuthGuard(payload.sub, payload.organizationId);

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Verify the organization ID matches the token
    if (user.organizationId !== payload.organizationId) {
      throw new UnauthorizedException('Organization mismatch');
    }

    // Verify user is active
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active');
    }

    // Return user object - this will be attached to request.user
    return user;
  }
}