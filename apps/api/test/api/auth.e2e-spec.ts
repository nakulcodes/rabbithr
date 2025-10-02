import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TestUtils, TestContext } from '../utils/test-utils';
import { TEST_USERS } from '../fixtures/test-data';

describe('Authentication API (e2e)', () => {
  let context: TestContext;
  let app: INestApplication;

  beforeAll(async () => {
    context = await TestUtils.setupTestApp();
    app = context.app;
  });

  afterAll(async () => {
    await TestUtils.teardownTestApp(context);
  });

  beforeEach(async () => {
    await TestUtils.cleanupDatabase(context);
  });

  describe('POST /auth/login', () => {
    it('should successfully login with valid credentials', async () => {
      // Create test user first
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.admin);

      const response = await request(app.getHttpServer()).post('/auth/login').send({
        email: testUser.email,
        password: 'password123', // Assuming this is the test password
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user).toHaveProperty('id', testUser.id);
      expect(response.body.data.user).toHaveProperty('email', testUser.email);

      // Should set HTTP-only cookie
      expect(response.headers['set-cookie']).toBeDefined();
      const cookies = response.headers['set-cookie'];
      expect(cookies.some((cookie: string) => cookie.includes('accessToken'))).toBe(true);
    });

    it('should fail with invalid email', async () => {
      const response = await request(app.getHttpServer()).post('/auth/login').send({
        email: 'nonexistent@test.com',
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('statusCode', 401);
      expect(response.body).toHaveProperty('message');
    });

    it('should fail with invalid password', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.admin);

      const response = await request(app.getHttpServer()).post('/auth/login').send({
        email: testUser.email,
        password: 'wrongpassword',
      });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('statusCode', 401);
    });

    it('should fail with inactive user', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.inactive);

      const response = await request(app.getHttpServer()).post('/auth/login').send({
        email: testUser.email,
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('statusCode', 401);
    });

    it('should fail with missing credentials', async () => {
      const response = await request(app.getHttpServer()).post('/auth/login').send({});

      TestUtils.expectValidationError(response);
    });

    it('should fail with invalid email format', async () => {
      const response = await request(app.getHttpServer()).post('/auth/login').send({
        email: 'invalid-email',
        password: 'password123',
      });

      TestUtils.expectValidationError(response, 'email');
    });
  });

  describe('POST /auth/logout', () => {
    it('should successfully logout authenticated user', async () => {
      // Create and authenticate user
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.admin);
      const { authCookie } = await TestUtils.authenticateUser(context, testUser);

      const response = await TestUtils.makeAuthenticatedRequest(app, authCookie).post(
        '/auth/logout',
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);

      // Should clear the cookie
      expect(response.headers['set-cookie']).toBeDefined();
      const cookies = response.headers['set-cookie'];
      expect(
        cookies.some(
          (cookie: string) => cookie.includes('accessToken=') && cookie.includes('Max-Age=0'),
        ),
      ).toBe(true);
    });

    it('should work even without authentication', async () => {
      const response = await request(app.getHttpServer()).post('/auth/logout');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });
  });

  describe('GET /auth/me', () => {
    it('should return current user info when authenticated', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.admin);
      const { authCookie } = await TestUtils.authenticateUser(context, testUser);

      const response = await TestUtils.makeAuthenticatedRequest(app, authCookie).get('/auth/me');

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('id', testUser.id);
      expect(response.body.data).toHaveProperty('email', testUser.email);
      expect(response.body.data).toHaveProperty('firstName', testUser.firstName);
      expect(response.body.data).toHaveProperty('lastName', testUser.lastName);
      expect(response.body.data).toHaveProperty('userType', testUser.userType);
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should fail when not authenticated', async () => {
      const response = await request(app.getHttpServer()).get('/auth/me');

      TestUtils.expectUnauthorized(response);
    });

    it('should fail with invalid token', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Cookie', 'accessToken=invalid-token');

      TestUtils.expectUnauthorized(response);
    });
  });

  describe('POST /auth/refresh', () => {
    it('should refresh token for authenticated user', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.admin);
      const { authCookie } = await TestUtils.authenticateUser(context, testUser);

      const response = await TestUtils.makeAuthenticatedRequest(app, authCookie).post(
        '/auth/refresh',
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);

      // Should set new cookie
      expect(response.headers['set-cookie']).toBeDefined();
      const cookies = response.headers['set-cookie'];
      expect(cookies.some((cookie: string) => cookie.includes('accessToken'))).toBe(true);
    });

    it('should fail when not authenticated', async () => {
      const response = await request(app.getHttpServer()).post('/auth/refresh');

      TestUtils.expectUnauthorized(response);
    });
  });
});
