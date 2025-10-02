import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TestUtils, TestContext, AuthenticatedUser } from '../utils/test-utils';
import { TEST_USERS, VALID_USER_PAYLOAD, INVALID_USER_PAYLOADS } from '../fixtures/test-data';

describe('Users API (e2e)', () => {
  let context: TestContext;
  let app: INestApplication;
  let adminUser: AuthenticatedUser;
  let regularUser: AuthenticatedUser;

  beforeAll(async () => {
    context = await TestUtils.setupTestApp();
    app = context.app;

    // Create authenticated users for tests
    const admin = await TestUtils.createTestUser(context, TEST_USERS.admin);
    adminUser = await TestUtils.authenticateUser(context, admin);

    const user = await TestUtils.createTestUser(context, TEST_USERS.doctor);
    regularUser = await TestUtils.authenticateUser(context, user);
  });

  afterAll(async () => {
    await TestUtils.teardownTestApp(context);
  });

  beforeEach(async () => {
    // Don't clean up admin and regular user, but clean other test data
    await context.queueRepository.delete({});
    await context.patientRepository.delete({});
  });

  describe('GET /users', () => {
    it('should return paginated list of users for admin', async () => {
      // Create additional test users
      await TestUtils.createTestUser(context, TEST_USERS.optometrist);
      await TestUtils.createTestUser(context, TEST_USERS.receptionist);

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .get('/users')
        .query({ page: 1, limit: 10 });

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.data).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data.items)).toBe(true);
      expect(response.body.data.items.length).toBeGreaterThan(0);

      // Check pagination structure
      expect(response.body.data.pagination).toHaveProperty('page', 1);
      expect(response.body.data.pagination).toHaveProperty('limit', 10);
      expect(response.body.data.pagination).toHaveProperty('total');
      expect(response.body.data.pagination).toHaveProperty('totalPages');
    });

    it('should filter users by active status', async () => {
      await TestUtils.createTestUser(context, TEST_USERS.inactive);

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .get('/users')
        .query({ isActive: true });

      TestUtils.expectSuccess(response);
      expect(response.body.data.items.every((user: any) => user.isActive === true)).toBe(true);
    });

    it('should filter users by user type', async () => {
      await TestUtils.createTestUser(context, TEST_USERS.doctor);
      await TestUtils.createTestUser(context, TEST_USERS.optometrist);

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .get('/users')
        .query({ userType: 'doctor' });

      TestUtils.expectSuccess(response);
      expect(response.body.data.items.every((user: any) => user.userType === 'doctor')).toBe(true);
    });

    it('should search users by name or email', async () => {
      const testUser = await TestUtils.createTestUser(context, {
        firstName: 'Searchable',
        lastName: 'User',
        email: 'searchable@test.com',
      });

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .get('/users')
        .query({ search: 'Searchable' });

      TestUtils.expectSuccess(response);
      expect(response.body.data.items.some((user: any) => user.id === testUser.id)).toBe(true);
    });

    it('should fail for non-admin users', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie).get(
        '/users',
      );

      TestUtils.expectForbidden(response);
    });

    it('should fail for unauthenticated users', async () => {
      const response = await request(app.getHttpServer()).get('/users');

      TestUtils.expectUnauthorized(response);
    });
  });

  describe('GET /users/:id', () => {
    it('should return user by id for admin', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.doctor);

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        `/users/${testUser.id}`,
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('id', testUser.id);
      expect(response.body.data).toHaveProperty('email', testUser.email);
      expect(response.body.data).toHaveProperty('firstName', testUser.firstName);
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should allow user to view their own profile', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie).get(
        `/users/${regularUser.user.id}`,
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('id', regularUser.user.id);
    });

    it('should prevent regular user from viewing other profiles', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie).get(
        `/users/${adminUser.user.id}`,
      );

      TestUtils.expectForbidden(response);
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        `/users/${fakeId}`,
      );

      TestUtils.expectNotFound(response);
    });

    it('should fail with invalid UUID', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        '/users/invalid-uuid',
      );

      expect(response.status).toBe(400);
    });
  });

  describe('POST /users', () => {
    it('should create new user for admin', async () => {
      const newUserData = {
        ...VALID_USER_PAYLOAD,
        email: `newuser-${Date.now()}@test.com`,
        roleId: regularUser.user.roleId,
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/users')
        .send(newUserData);

      expect(response.status).toBe(201);
      TestUtils.expectSuccess(response, 201);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('email', newUserData.email);
      expect(response.body.data).toHaveProperty('firstName', newUserData.firstName);
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should fail with duplicate email', async () => {
      const userData = {
        ...VALID_USER_PAYLOAD,
        email: adminUser.user.email,
        roleId: regularUser.user.roleId,
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/users')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });

    it('should fail with invalid email', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/users')
        .send(INVALID_USER_PAYLOADS.invalidEmail);

      TestUtils.expectValidationError(response, 'email');
    });

    it('should fail with missing required fields', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/users')
        .send(INVALID_USER_PAYLOADS.missingEmail);

      TestUtils.expectValidationError(response);
    });

    it('should fail for non-admin users', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie)
        .post('/users')
        .send(VALID_USER_PAYLOAD);

      TestUtils.expectForbidden(response);
    });
  });

  describe('PATCH /users/:id', () => {
    it('should update user for admin', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.receptionist);

      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        isActive: false,
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .patch(`/users/${testUser.id}`)
        .send(updateData);

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('firstName', 'Updated');
      expect(response.body.data).toHaveProperty('lastName', 'Name');
      expect(response.body.data).toHaveProperty('isActive', false);
    });

    it('should allow user to update own profile (limited fields)', async () => {
      const updateData = {
        firstName: 'Self-Updated',
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie)
        .patch(`/users/${regularUser.user.id}`)
        .send(updateData);

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('firstName', 'Self-Updated');
    });

    it('should prevent regular user from updating other profiles', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie)
        .patch(`/users/${adminUser.user.id}`)
        .send({ firstName: 'Hacked' });

      TestUtils.expectForbidden(response);
    });

    it('should fail with invalid email format', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.receptionist);

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .patch(`/users/${testUser.id}`)
        .send({ email: 'invalid-email' });

      TestUtils.expectValidationError(response, 'email');
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .patch(`/users/${fakeId}`)
        .send({ firstName: 'Test' });

      TestUtils.expectNotFound(response);
    });
  });

  describe('DELETE /users/:id', () => {
    it('should soft delete user for admin', async () => {
      const testUser = await TestUtils.createTestUser(context, TEST_USERS.receptionist);

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).delete(
        `/users/${testUser.id}`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');

      // Verify user is soft deleted (should not appear in normal queries)
      const getResponse = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        `/users/${testUser.id}`,
      );

      TestUtils.expectNotFound(getResponse);
    });

    it('should prevent user from deleting themselves', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie).delete(
        `/users/${regularUser.user.id}`,
      );

      TestUtils.expectForbidden(response);
    });

    it('should prevent regular user from deleting others', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, regularUser.authCookie).delete(
        `/users/${adminUser.user.id}`,
      );

      TestUtils.expectForbidden(response);
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).delete(
        `/users/${fakeId}`,
      );

      TestUtils.expectNotFound(response);
    });
  });
});
