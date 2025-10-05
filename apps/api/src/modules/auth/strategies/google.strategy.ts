import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { GoogleAuthService } from '../services/google-auth.service';
import { GoogleProfile } from '@template/shared';
import { GoogleConfig } from '@src/config/configuration';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private readonly configService: ConfigService,
    private readonly googleAuthService: GoogleAuthService,
  ) {
    const googleConfig = configService.get<GoogleConfig>('google')!;

    if (!googleConfig.clientID || !googleConfig.clientSecret) {
      throw new Error('Google OAuth configuration is missing. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.');
    }

    super({
      clientID: googleConfig.clientID,
      clientSecret: googleConfig.clientSecret,
      callbackURL: googleConfig.callbackURL,
      scope: ['email', 'profile'],
      passReqToCallback: true, // Pass request object to validate method
    });
  }

  async validate(
    request: any,
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    try {
      // Convert Passport profile to our GoogleProfile interface
      const googleProfile: GoogleProfile = {
        id: profile.id,
        emails: profile.emails || [],
        name: {
          givenName: profile.name?.givenName || '',
          familyName: profile.name?.familyName || '',
        },
        photos: profile.photos || [],
      };

      // Extract request info for session tracking
      const ipAddress = request.ip;
      const userAgent = request.headers['user-agent'];
      const deviceInfo = JSON.stringify({
        userAgent: userAgent || '',
        ip: ipAddress || '',
        acceptLanguage: request.headers['accept-language'] || '',
      });

      // Handle Google OAuth callback through our service
      const result = await this.googleAuthService.handleGoogleCallback(
        googleProfile,
        ipAddress,
        userAgent,
        deviceInfo,
      );

      // Return result to be used by the controller
      done(null, result);
    } catch (error) {
      // Pass error to Passport error handling
      done(error);
    }
  }
}