// import { Injectable, UnauthorizedException } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { ExtractJwt, Strategy } from 'passport-jwt';
// import { ConfigurationService } from '@config/configuration.service';
// import { UserAuthService } from '../services/user-auth.service';
// import { JwtPayload } from '../services/token.service';
// import { User } from '@db/entities/user.entity';

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
//   constructor(
//     private readonly configService: ConfigurationService,
//     private readonly userAuthService: UserAuthService,
//   ) {
//     super({
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//       ignoreExpiration: false,
//       secretOrKey: configService.get('JWT_SECRET'),
//       passReqToCallback: false,
//     });
//   }

//   /**
//    * Validate JWT payload and return user information
//    * This method is called by Passport when a JWT token is validated
//    */
//   async validate(payload: JwtPayload): Promise<User> {
//     // Verify that this is an access token
//     if (payload.type !== 'access') {
//       throw new UnauthorizedException('Invalid token type');
//     }

//     // Find the user and verify they exist and are active
//     const user = await this.userAuthService.findUserById(payload.sub, payload.organizationId);

//     if (!user) {
//       throw new UnauthorizedException('User not found or inactive');
//     }

//     // Verify the organization ID matches the token
//     if (user.organizationId !== payload.organizationId) {
//       throw new UnauthorizedException('Organization mismatch');
//     }

//     // Verify user is active
//     if (user.status !== 'active') {
//       throw new UnauthorizedException('User account is not active');
//     }

//     // Return user object - this will be attached to request.user
//     return user;
//   }
// }