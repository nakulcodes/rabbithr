import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiCookieAuth,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import {
  AuthLoginRequest as LoginDto,
  ErrorResponseDto,
  ApiResponseDto,
  UserResponseDto,
} from '@template/shared';
import { handleNormalResponse } from '@src/common/helpers/response.helper';
import { Public } from '@src/common/decorators/public.decorator';
import { GetCurrentUser } from '@src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from '@src/common/guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'User login',
    description:
      'Authenticate user with email and password. Sets HTTP-only authentication cookie on success.',
  })
  @ApiBody({
    type: LoginDto,
    description: 'User login credentials',
    examples: {
      'Super Admin': {
        summary: 'Super Admin Login',
        description: 'Default super admin credentials',
        value: {
          email: 'superadmin@example.com',
          password: 'SuperAdmin@123',
        },
      },
      'Regular User': {
        summary: 'Regular User Login',
        description: 'Example regular user login',
        value: {
          email: 'john.doe@example.com',
          password: 'SecurePassword123!',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: ApiResponseDto<UserResponseDto>,
    headers: {
      'Set-Cookie': {
        description: 'Authentication cookie (HTTP-only)',
        schema: {
          type: 'string',
          example: 'auth-token=abc123...; HttpOnly; Secure; SameSite=Strict; Max-Age=604800',
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body',
    type: ErrorResponseDto,
    example: {
      statusCode: 400,
      message: ['email must be a valid email', 'password should not be empty'],
      error: 'Bad Request',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/auth/login',
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid credentials or inactive account',
    type: ErrorResponseDto,
    example: {
      statusCode: 401,
      message: 'Invalid credentials',
      error: 'Unauthorized',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/auth/login',
    },
  })
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    const result = await this.authService.login(loginDto, ipAddress, userAgent);

    // Set HTTP-only cookie
    res.cookie('auth-token', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return handleNormalResponse(
      { token: result.token, user: result.user },
      'Login successful',
      200,
      req.path,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'User logout',
    description: 'Logout current user by invalidating session and clearing authentication cookie.',
  })
  @ApiCookieAuth('auth-token')
  @ApiResponse({
    status: 200,
    description: 'Logout successful',
    type: ApiResponseDto<null>,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid or expired authentication token',
    type: ErrorResponseDto,
    example: {
      statusCode: 401,
      message: 'Invalid or expired session',
      error: 'Unauthorized',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/auth/logout',
    },
  })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req['sessionToken'];
    if (token) {
      await this.authService.logout(token);
    }

    res.clearCookie('auth-token');

    return handleNormalResponse(null, 'Logged out successfully', 200, req.path);
  }

  @UseGuards(JwtAuthGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh authentication token',
    description: 'Refresh the current authentication token to extend session.',
  })
  @ApiCookieAuth('auth-token')
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    type: ApiResponseDto<UserResponseDto>,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid or expired authentication token',
    type: ErrorResponseDto,
  })
  async refreshToken(
    @GetCurrentUser() user: { id: string },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const oldToken = req['sessionToken'] || '';

    // Generate new session token
    const newToken = await this.authService.refreshUserSession(user.id, oldToken);

    // Set new HTTP-only cookie
    res.cookie('auth-token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Get updated user data
    const userData = await this.authService.getCurrentUser(user.id);

    return handleNormalResponse(
      { token: newToken, user: userData },
      'Token refreshed successfully',
      200,
      req.path,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({
    summary: 'Get current user',
    description:
      'Retrieve detailed information about the currently authenticated user including permissions.',
  })
  @ApiCookieAuth('auth-token')
  @ApiResponse({
    status: 200,
    description: 'Current user information retrieved successfully',
    type: ApiResponseDto<UserResponseDto>,
    example: {
      id: 'c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      userType: 'doctor',
      isSuperAdmin: false,
      isActive: true,
      lastLoginAt: '2024-01-15T08:30:00.000Z',
      departmentId: 'd4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i8k',
      roleId: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
      role: {
        id: 'e4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i9l',
        name: 'Doctor',
        permissions: ['patient:read', 'patient:update', 'prescription:create'],
      },
      permissions: ['patient:read', 'patient:update', 'prescription:create'],
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-15T10:30:00.000Z',
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid or expired authentication token',
    type: ErrorResponseDto,
    example: {
      statusCode: 401,
      message: 'Invalid or expired session',
      error: 'Unauthorized',
      timestamp: '2024-01-15T10:30:00.000Z',
      path: '/api/v1/auth/me',
    },
  })
  async getCurrentUser(@GetCurrentUser() user: { id: string }, @Req() req: Request) {
    const userData = await this.authService.getCurrentUser(user.id);
    return handleNormalResponse(
      userData,
      'Current user information retrieved successfully',
      200,
      req.path,
    );
  }
}
