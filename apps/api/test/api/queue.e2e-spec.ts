import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TestUtils, TestContext, AuthenticatedUser } from '../utils/test-utils';
import {
  TEST_USERS,
  TEST_PATIENTS,
  VALID_QUEUE_PAYLOAD,
  INVALID_QUEUE_PAYLOADS,
} from '../fixtures/test-data';
import { Patient } from '@src/db/entities/patient.entity';

describe('Queue API (e2e)', () => {
  let context: TestContext;
  let app: INestApplication;
  let adminUser: AuthenticatedUser;
  let doctorUser: AuthenticatedUser;
  let optometristUser: AuthenticatedUser;
  let receptionistUser: AuthenticatedUser;
  let testPatient: Patient;

  beforeAll(async () => {
    context = await TestUtils.setupTestApp();
    app = context.app;

    // Create authenticated users for tests
    const admin = await TestUtils.createTestUser(context, TEST_USERS.admin);
    adminUser = await TestUtils.authenticateUser(context, admin);

    const doctor = await TestUtils.createTestUser(context, TEST_USERS.doctor);
    doctorUser = await TestUtils.authenticateUser(context, doctor);

    const optometrist = await TestUtils.createTestUser(context, TEST_USERS.optometrist);
    optometristUser = await TestUtils.authenticateUser(context, optometrist);

    const receptionist = await TestUtils.createTestUser(context, TEST_USERS.receptionist);
    receptionistUser = await TestUtils.authenticateUser(context, receptionist);

    // Create test patient
    testPatient = await TestUtils.createTestPatient(context, TEST_PATIENTS.patient1);
  });

  afterAll(async () => {
    await TestUtils.teardownTestApp(context);
  });

  beforeEach(async () => {
    // Clean up queue data between tests
    await context.queueRepository.delete({});
  });

  describe('POST /queue', () => {
    it('should create new queue entry', async () => {
      const queueData = {
        ...VALID_QUEUE_PAYLOAD,
        patientId: testPatient.id,
        assignedUserId: doctorUser.user.id,
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/queue')
        .send(queueData);

      expect(response.status).toBe(201);
      TestUtils.expectSuccess(response, 201);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('queueNumber');
      expect(response.body.data).toHaveProperty('queueType', queueData.queueType);
      expect(response.body.data).toHaveProperty('patientId', queueData.patientId);
      expect(response.body.data).toHaveProperty('assignedUserId', queueData.assignedUserId);
      expect(response.body.data).toHaveProperty('status', 'waiting');
    });

    it('should auto-generate queue number when not provided', async () => {
      const queueData = {
        patientId: testPatient.id,
        queueType: 'registration' as const,
        assignedUserId: receptionistUser.user.id,
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/queue')
        .send(queueData);

      expect(response.status).toBe(201);
      expect(response.body.data).toHaveProperty('queueNumber');
      expect(response.body.data.queueNumber).toMatch(/^R\d{3}$/);
    });

    it('should fail with missing required fields', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/queue')
        .send(INVALID_QUEUE_PAYLOADS.missingPatientId);

      TestUtils.expectValidationError(response);
    });

    it('should fail with invalid queue type', async () => {
      const queueData = {
        ...INVALID_QUEUE_PAYLOADS.invalidQueueType,
        patientId: testPatient.id,
        assignedUserId: doctorUser.user.id,
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie)
        .post('/queue')
        .send(queueData);

      TestUtils.expectValidationError(response, 'queueType');
    });

    it('should fail for unauthorized users', async () => {
      const response = await request(app.getHttpServer()).post('/queue').send(VALID_QUEUE_PAYLOAD);

      TestUtils.expectUnauthorized(response);
    });
  });

  describe('GET /queue', () => {
    beforeEach(async () => {
      // Create test queue entries
      await TestUtils.createTestQueue(context, {
        queueType: 'registration',
        patient: testPatient,
        assignedUser: receptionistUser.user,
      });
      await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'called',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it('should return all queue entries for admin', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        '/queue',
      );

      TestUtils.expectSuccess(response);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);

      // Check queue structure
      const queue = response.body.data[0];
      expect(queue).toHaveProperty('id');
      expect(queue).toHaveProperty('queueNumber');
      expect(queue).toHaveProperty('queueType');
      expect(queue).toHaveProperty('status');
      expect(queue).toHaveProperty('patient');
      expect(queue).toHaveProperty('assignedUser');
    });

    it('should filter queues by status', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        '/queue/status/called',
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data.every((queue: any) => queue.status === 'called')).toBe(true);
    });

    it('should filter queues by type', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        '/queue/type/doctor',
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data.every((queue: any) => queue.queueType === 'doctor')).toBe(true);
    });

    it('should return queues assigned to user', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        `/queue/assigned/${doctorUser.user.id}`,
      );

      TestUtils.expectSuccess(response);
      expect(
        response.body.data.every((queue: any) => queue.assignedUserId === doctorUser.user.id),
      ).toBe(true);
    });
  });

  describe('GET /queue/my-queue', () => {
    beforeEach(async () => {
      await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it("should return current user's assigned queues", async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        '/queue/my-queue',
      );

      TestUtils.expectSuccess(response);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(
        response.body.data.every((queue: any) => queue.assignedUserId === doctorUser.user.id),
      ).toBe(true);
    });

    it('should return empty array when user has no queues', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(
        app,
        optometristUser.authCookie,
      ).get('/queue/my-queue');

      TestUtils.expectSuccess(response);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(0);
    });
  });

  describe('GET /queue/my-active-queue', () => {
    beforeEach(async () => {
      await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'waiting',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
      await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'completed',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it('should return only active (waiting) queues for current user', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        '/queue/my-active-queue',
      );

      TestUtils.expectSuccess(response);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(
        response.body.data.every(
          (queue: any) => queue.assignedUserId === doctorUser.user.id && queue.status === 'waiting',
        ),
      ).toBe(true);
    });
  });

  describe('GET /queue/my-stats', () => {
    beforeEach(async () => {
      await TestUtils.createTestQueue(context, {
        status: 'waiting',
        assignedUser: doctorUser.user,
        patient: testPatient,
      });
      await TestUtils.createTestQueue(context, {
        status: 'completed',
        assignedUser: doctorUser.user,
        patient: testPatient,
      });
    });

    it('should return queue statistics for current user', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        '/queue/my-stats',
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('total');
      expect(response.body.data).toHaveProperty('waiting');
      expect(response.body.data).toHaveProperty('inProgress');
      expect(response.body.data).toHaveProperty('completed');
      expect(response.body.data).toHaveProperty('cancelled');
      expect(typeof response.body.data.total).toBe('number');
      expect(response.body.data.total).toBeGreaterThan(0);
    });
  });

  describe('GET /queue/patient/:patientId/journey', () => {
    beforeEach(async () => {
      await TestUtils.createTestQueue(context, {
        queueType: 'registration',
        status: 'completed',
        patient: testPatient,
        assignedUser: receptionistUser.user,
      });
      await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'waiting',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it('should return patient journey history', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        `/queue/patient/${testPatient.id}/journey`,
      );

      TestUtils.expectSuccess(response);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.every((queue: any) => queue.patientId === testPatient.id)).toBe(
        true,
      );
    });
  });

  describe('GET /queue/patient/:patientId/status', () => {
    beforeEach(async () => {
      await TestUtils.createTestQueue(context, {
        queueType: 'registration',
        status: 'completed',
        patient: testPatient,
        assignedUser: receptionistUser.user,
      });
      await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'waiting',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it('should return patient current status and journey progress', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        `/queue/patient/${testPatient.id}/status`,
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('journeyStage');
      expect(response.body.data).toHaveProperty('totalStages');
      expect(response.body.data).toHaveProperty('isComplete');
      expect(typeof response.body.data.journeyStage).toBe('number');
      expect(typeof response.body.data.totalStages).toBe('number');
      expect(typeof response.body.data.isComplete).toBe('boolean');
    });
  });

  describe('POST /queue/call-next/:queueType', () => {
    beforeEach(async () => {
      await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'waiting',
        priority: 'normal',
        positionInQueue: 1,
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it('should call next patient in queue', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .post('/queue/call-next/doctor')
        .send({ assignedUserId: doctorUser.user.id });

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('status', 'called');
      expect(response.body.data).toHaveProperty('calledAt');
    });

    it('should fail when no patients are waiting', async () => {
      // Clear all queues
      await context.queueRepository.delete({});

      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .post('/queue/call-next/doctor')
        .send({ assignedUserId: doctorUser.user.id });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message', 'No patients waiting in queue');
    });
  });

  describe('PATCH /queue/:id', () => {
    let testQueue: any;

    beforeEach(async () => {
      testQueue = await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'waiting',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it('should update queue status', async () => {
      const updateData = {
        status: 'in_progress',
        notes: 'Patient checked in',
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .patch(`/queue/${testQueue.id}`)
        .send(updateData);

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('status', 'in_progress');
      expect(response.body.data).toHaveProperty('notes', 'Patient checked in');
    });

    it('should fail with invalid status', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .patch(`/queue/${testQueue.id}`)
        .send({ status: 'invalid-status' });

      TestUtils.expectValidationError(response);
    });

    it('should fail for non-existent queue', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .patch(`/queue/${fakeId}`)
        .send({ status: 'completed' });

      TestUtils.expectNotFound(response);
    });
  });

  describe('DELETE /queue/:id', () => {
    let testQueue: any;

    beforeEach(async () => {
      testQueue = await TestUtils.createTestQueue(context, {
        queueType: 'doctor',
        status: 'waiting',
        patient: testPatient,
        assignedUser: doctorUser.user,
      });
    });

    it('should cancel queue entry', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).delete(
        `/queue/${testQueue.id}`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');

      // Verify queue is cancelled
      const updatedQueue = await context.queueRepository.findOne({
        where: { id: testQueue.id },
      });
      expect(updatedQueue?.status).toBe('cancelled');
    });

    it('should fail for non-existent queue', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).delete(
        `/queue/${fakeId}`,
      );

      TestUtils.expectNotFound(response);
    });
  });
});
