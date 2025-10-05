import { Injectable, Logger } from '@nestjs/common';
import { UserRepository } from '@src/db/repositories/user.repository';
import { OrganizationRepository } from '@src/db/repositories/organization.repository';
import { SessionRepository } from '@src/db/repositories/session.repository';
import { TokenService } from './token.service';
import { User } from '@src/db/entities/user.entity';
import { Organization } from '@src/db/entities/organization.entity';
import { TokenType } from '@src/db/entities/session.entity';
import { OrganizationType, UserStatus } from '@src/common/constants/enum';
import {
  GoogleProfile,
  getVerifiedEmail,
  extractDomain,
  isBusinessDomain,
  generateCompanyName,
  sanitizeSlug
} from '@template/shared';

export interface GoogleAuthResult {
  user: User;
  organization: Organization;
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
}

@Injectable()
export class GoogleAuthService {
  private readonly logger = new Logger(GoogleAuthService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly organizationRepository: OrganizationRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly tokenService: TokenService,
  ) {}

  async handleGoogleCallback(
    profile: GoogleProfile,
    ipAddress?: string,
    userAgent?: string,
    deviceInfo?: string,
  ): Promise<GoogleAuthResult> {
    const email = getVerifiedEmail(profile);
    if (!email) {
      throw new Error('No verified email found in Google profile');
    }

    const domain = extractDomain(email);
    const isBusinessDomainFlag = isBusinessDomain(domain);

    // Try to find existing user
    let user = await this.userRepository.findByEmailWithRole(email);
    let organization: Organization;
    let isNewUser = false;

    if (user) {
      // Existing user - get their organization
      organization = await this.getOrganizationById(user.organizationId);

      // Update Google ID if not set
      if (!user.googleId) {
        await this.userRepository.update(user.id, { googleId: profile.id });
        user.googleId = profile.id;
      }
    } else {
      // New user - create user and organization
      isNewUser = true;

      // Create or find organization based on domain
      organization = await this.findOrCreateOrganization(domain, isBusinessDomainFlag, email);

      // Create new user
      user = await this.createUser(profile, email, organization.id);
    }

    // Generate JWT tokens
    const tokens = this.tokenService.generateTokenPair(user.id, user.email, user.organizationId);

    // Create session for refresh token tracking
    await this.createSession(user.id, tokens.refreshToken, ipAddress, userAgent, deviceInfo);

    // Update last login
    await this.userRepository.updateLastLogin(user.id);

    return {
      user,
      organization,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      isNewUser,
    };
  }

  private async findOrCreateOrganization(domain: string, isBusinessDomain: boolean, email: string): Promise<Organization> {
    if (isBusinessDomain) {
      // Business domain - try to find existing organization by domain
      let organization = await this.organizationRepository.findByDomain(domain);

      if (!organization) {
        // Create new company organization
        const companyName = generateCompanyName(domain);
        const slug = await this.organizationRepository.generateUniqueSlug(
          domain.split('.')[0] || '' // Use domain name as base slug
        );

        organization = await this.organizationRepository.createOrganization({
          name: companyName,
          domain,
          slug,
          type: OrganizationType.COMPANY,
          websiteUrl: `https://${domain}`,
        });

        this.logger.log(`Created new company organization: ${organization.name} (${domain})`);
      }

      return organization;
    } else {
      // Personal domain - create personal organization with unique slug
      const emailPrefix = email.split('@')[0] || 'user';
      const baseSlug = sanitizeSlug(emailPrefix);
      const slug = await this.organizationRepository.generateUniqueSlug(baseSlug);

      const organization = await this.organizationRepository.createOrganization({
        name: `${emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1)}'s Organization`,
        domain: `personal-${slug}.local`, // Unique domain for personal orgs
        slug,
        type: OrganizationType.PERSONAL,
      });

      this.logger.log(`Created new personal organization: ${organization.name} (${slug})`);
      return organization;
    }
  }

  private async createUser(profile: GoogleProfile, email: string, organizationId: string): Promise<User> {
    const userData = {
      email,
      firstName: profile.name.givenName,
      lastName: profile.name.familyName,
      googleId: profile.id,
      organizationId,
      status: UserStatus.ACTIVE,
      password: '', // No password for Google users
    };

    const user = await this.userRepository.createAndSaveUserWithOrganization(userData, organizationId);
    this.logger.log(`Created new user: ${user.email} (${user.id})`);

    return user;
  }

  private async getOrganizationById(organizationId: string): Promise<Organization> {
    const organization = await this.organizationRepository.findById(organizationId);
    if (!organization) {
      throw new Error(`Organization not found: ${organizationId}`);
    }
    return organization;
  }

  private async createSession(
    userId: string,
    refreshToken: string,
    ipAddress?: string,
    userAgent?: string,
    deviceInfo?: string,
  ): Promise<void> {
    const expiresAt = this.tokenService.getTokenExpiration(refreshToken) ||
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.sessionRepository.create({
      token: refreshToken,
      userId,
      expiresAt,
      tokenType: TokenType.REFRESH,
      ...(ipAddress && { ipAddress }),
      ...(userAgent && { userAgent }),
      ...(deviceInfo && { deviceInfo }),
      isActive: true,
      loginAt: new Date(),
      lastActivityAt: new Date(),
    });
  }
}