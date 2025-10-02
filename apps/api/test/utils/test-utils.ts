import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as request from 'supertest';
import * as cookieParser from 'cookie-parser';

import { AppModule } from '@src/app.module';
import { User } from '@src/db/entities/user.entity';
import { Patient } from '@src/db/entities/patient.entity';
import { Queue } from '@src/db/entities/queue.entity';
import { Role } from '@src/db/entities/role.entity';
import { JwtService } from '@nestjs/jwt';

export interface TestContext {
  app: INestApplication;
  moduleRef: TestingModule;
  userRepository: Repository<User>;
  patientRepository: Repository<Patient>;
  queueRepository: Repository<Queue>;
  roleRepository: Repository<Role>;
  jwtService: JwtService;
}

export interface AuthenticatedUser {
  user: User;
  authCookie: string;
  authToken: string;
}

export class TestUtils {
  static async setupTestApp(): Promise<TestContext> {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const app = moduleFixture.createNestApplication();

    // Setup middleware and pipes like in main.ts
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    const userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    const patientRepository = moduleFixture.get<Repository<Patient>>(getRepositoryToken(Patient));
    const queueRepository = moduleFixture.get<Repository<Queue>>(getRepositoryToken(Queue));
    const roleRepository = moduleFixture.get<Repository<Role>>(getRepositoryToken(Role));
    const jwtService = moduleFixture.get<JwtService>(JwtService);

    return {
      app,
      moduleRef: moduleFixture,
      userRepository,
      patientRepository,
      queueRepository,
      roleRepository,
      jwtService,
    };
  }

  static async teardownTestApp(context: TestContext): Promise<void> {
    await context.app.close();
  }

  static async cleanupDatabase(context: TestContext): Promise<void> {
    // Clean up test data in reverse dependency order
    await context.queueRepository.delete({});
    await context.patientRepository.delete({});
    await context.userRepository.delete({});
    // Don't delete roles as they might be seed data
  }

  static async createTestUser(
    context: TestContext,
    userData: Partial<User> & { roleName?: string } = {},
  ): Promise<User> {
    const { roleRepository, userRepository } = context;

    // Get role by name or create default
    let role;
    if (userData.roleName) {
      role = await roleRepository.findOne({ where: { name: userData.roleName } });
      if (!role) {
        role = roleRepository.create({
          name: userData.roleName,
          permissions: ['user:read'],
        });
        role = await roleRepository.save(role);
      }
    } else {
      role = await roleRepository.findOne({ where: { name: 'user' } });
      if (!role) {
        role = roleRepository.create({
          name: 'user',
          permissions: ['user:read'],
        });
        role = await roleRepository.save(role);
      }
    }

    const user = userRepository.create({
      firstName: 'Test',
      lastName: 'User',
      email: `test${Date.now()}@example.com`,
      isActive: true,
      userType: 'staff',
      roleId: role.id,
      ...userData,
    });

    return await userRepository.save(user);
  }

  static async authenticateUser(context: TestContext, user: User): Promise<AuthenticatedUser> {
    const { jwtService } = context;

    const payload = {
      sub: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      userType: user.userType,
      isSuperAdmin: user.isSuperAdmin || false,
      roleId: user.roleId,
      permissions: [], // Add permissions if needed
    };

    const authToken = jwtService.sign(payload);
    const authCookie = `accessToken=${authToken}; Path=/; HttpOnly`;

    return {
      user,
      authToken,
      authCookie,
    };
  }

  static async createTestPatient(
    context: TestContext,
    patientData: Partial<Patient> = {},
  ): Promise<Patient> {
    const { patientRepository } = context;

    const patient = patientRepository.create({
      patientId: `P${Date.now()}`,
      firstName: 'Test',
      lastName: 'Patient',
      phone: '1234567890',
      dateOfBirth: new Date('1990-01-01'),
      gender: 'male',
      ...patientData,
    });

    return await patientRepository.save(patient);
  }

  static async createTestQueue(
    context: TestContext,
    queueData: Partial<Queue> & { patient?: Patient; assignedUser?: User } = {},
  ): Promise<Queue> {
    const { queueRepository } = context;

    const { patient, assignedUser, ...restQueueData } = queueData;

    const queue = queueRepository.create({
      queueNumber: `Q${Date.now()}`,
      queueType: 'registration',
      status: 'waiting',
      priority: 'normal',
      positionInQueue: 1,
      patientId: patient?.id || '',
      assignedUserId: assignedUser?.id || '',
      ...restQueueData,
    });

    return await queueRepository.save(queue);
  }

  static makeAuthenticatedRequest(
    app: INestApplication,
    authCookie: string,
  ): request.SuperTest<request.Test> {
    return request(app.getHttpServer()).set('Cookie', authCookie);
  }

  static expectValidationError(response: request.Response, field?: string) {
    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message');
    expect(response.body.statusCode).toBe(400);
    if (field) {
      expect(response.body.message.some((msg: string) => msg.includes(field))).toBe(true);
    }
  }

  static expectUnauthorized(response: request.Response) {
    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('statusCode', 401);
  }

  static expectForbidden(response: request.Response) {
    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty('statusCode', 403);
  }

  static expectNotFound(response: request.Response) {
    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('statusCode', 404);
  }

  static expectSuccess(response: request.Response, status: number = 200) {
    expect(response.status).toBe(status);
    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
  }
}
