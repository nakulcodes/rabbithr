import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';


@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private readonly configService: ConfigService,
  ) {
    const clientID = configService.get('app.google.clientID', { infer: true });
    const clientSecret = configService.get('app.google.clientSecret');
    const callbackURL = configService.get('app.google.callbackURL');

    if (!clientID || !clientSecret) {
      throw new Error('Google OAuth configuration is missing. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.');
    }

    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ['email', 'profile'],
      passReqToCallback: true, // Pass request object to validate method
    });
  }

  async validate(
    request: any,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    try {
      // Extract organization ID from state parameter if provided
      const state = request.query.state;
      let organizationId: string | undefined;

      if (state) {
        try {
          const stateData = JSON.parse(Buffer.from(state, 'base64').toString());
          organizationId = stateData.organizationId;
        } catch (error) {
          // Invalid state parameter, continue without organization ID
          // Organization will be determined by email domain
        }
      }

      // Convert Passport profile to our GoogleProfile interface
      const googleProfile = {
        id: profile.id,
        emails: profile.emails || [],
        name: {
          givenName: profile.name?.givenName || '',
          familyName: profile.name?.familyName || '',
        },
        photos: profile.photos || [],
      };

      // Handle Google OAuth callback through our service
      // const result = await this.googleAuthService.handleGoogleCallback(googleProfile);
      const result = googleProfile;
      // Return result to be used by the controller
      done(null, result);
    } catch (error) {
      // Pass error to Passport error handling
      done(error);
    }
  }
}