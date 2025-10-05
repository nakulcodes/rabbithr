import {
  Controller,
  Post,
  Get,
  Delete, 
  Body,
  Req,
  Param,
  UseGuards,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { GoogleAuthService, GoogleAuthResult } from './services/google-auth.service';
import {
  LoginDto,
  RefreshTokenDto,
  LogoutDto,
  AtsRoutes,
  getDeviceInfo,
} from '@template/shared';
import { handleNormalResponse } from '@src/common/helpers/response.helper';
import { Public } from '@src/common/decorators/public.decorator';
import { GetCurrentUser } from '@src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from '@src/common/guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleAuthService: GoogleAuthService,
  ) { }

  @Public()
  @Post(AtsRoutes.auth.v1.login)
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
  ) {
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];
    const deviceInfo = getDeviceInfo(req);

    const result = await this.authService.login(loginDto, ipAddress, userAgent, deviceInfo);

    return handleNormalResponse(
      {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user
      },
      'Login successful',
      200,
      req.path,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post(AtsRoutes.auth.v1.logout)
  async logout(@Body() logoutDto: LogoutDto, @Req() req: Request) {
    await this.authService.logoutFromRefreshToken(logoutDto.refreshToken);

    return handleNormalResponse(null, 'Logged out successfully', 200, req.path);
  }

  @Public()
  @Post(AtsRoutes.auth.v1.refreshToken)
  async refreshToken(
    @Body() refreshDto: RefreshTokenDto,
    @Req() req: Request,
  ) {
    const tokens = await this.authService.refreshTokens(refreshDto.refreshToken);

    return handleNormalResponse(
      {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken
      },
      'Token refreshed successfully',
      200,
      req.path,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(AtsRoutes.auth.v1.getCurrentUser)
  async getCurrentUser(@GetCurrentUser() user: { id: string, organizationId: string }, @Req() req: Request) {
    const userData = await this.authService.getCurrentUser(user.id, user.organizationId);
    return handleNormalResponse(
      userData,
      'Current user information retrieved successfully',
      200,
      req.path,
    );
  }

  // Google OAuth endpoints
  @Public()
  @Get(AtsRoutes.auth.v1.google)
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() req: Request) {
    // Passport will handle the redirect to Google
  }

  @Public()
  @Get(AtsRoutes.auth.v1.googleCallback)
  @UseGuards(AuthGuard('google'))
  async googleAuthCallback(@Req() req: Request) {
    // The user object will be attached by the GoogleStrategy
    const result = req.user as GoogleAuthResult;

    return handleNormalResponse(
      {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user,
        organization: result.organization,
        isNewUser: result.isNewUser,
      },
      result.isNewUser ? 'Account created successfully via Google' : 'Login successful via Google',
      200,
      req.path,
    );
  }
}
