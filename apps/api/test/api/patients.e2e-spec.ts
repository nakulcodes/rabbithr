import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TestUtils, TestContext, AuthenticatedUser } from '../utils/test-utils';
import { TEST_USERS, VALID_PATIENT_PAYLOAD, INVALID_PATIENT_PAYLOADS } from '../fixtures/test-data';

describe('Patients API (e2e)', () => {
  let context: TestContext;
  let app: INestApplication;
  let adminUser: AuthenticatedUser;
  let doctorUser: AuthenticatedUser;
  let receptionistUser: AuthenticatedUser;

  beforeAll(async () => {
    context = await TestUtils.setupTestApp();
    app = context.app;

    // Create authenticated users for tests
    const admin = await TestUtils.createTestUser(context, TEST_USERS.admin);
    adminUser = await TestUtils.authenticateUser(context, admin);

    const doctor = await TestUtils.createTestUser(context, TEST_USERS.doctor);
    doctorUser = await TestUtils.authenticateUser(context, doctor);

    const receptionist = await TestUtils.createTestUser(context, TEST_USERS.receptionist);
    receptionistUser = await TestUtils.authenticateUser(context, receptionist);
  });

  afterAll(async () => {
    await TestUtils.teardownTestApp(context);
  });

  beforeEach(async () => {
    // Clean up test data between tests
    await context.queueRepository.delete({});
    await context.patientRepository.delete({});
  });

  describe('POST /patients', () => {
    it('should create new patient', async () => {
      const patientData = {
        ...VALID_PATIENT_PAYLOAD,
        patientId: `P${Date.now()}`,
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .post('/patients')
        .send(patientData);

      expect(response.status).toBe(201);
      TestUtils.expectSuccess(response, 201);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('patientId', patientData.patientId);
      expect(response.body.data).toHaveProperty('firstName', patientData.firstName);
      expect(response.body.data).toHaveProperty('lastName', patientData.lastName);
      expect(response.body.data).toHaveProperty('phone', patientData.phone);
      expect(response.body.data).toHaveProperty('gender', patientData.gender);
    });

    it('should fail with duplicate patient ID', async () => {
      const patientData = {
        ...VALID_PATIENT_PAYLOAD,
        patientId: 'DUPLICATE001',
      };

      // Create first patient
      await TestUtils.createTestPatient(context, patientData);

      // Try to create duplicate
      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .post('/patients')
        .send(patientData);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });

    it('should fail with missing required fields', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .post('/patients')
        .send(INVALID_PATIENT_PAYLOADS.missingPatientId);

      TestUtils.expectValidationError(response);
    });

    it('should fail with invalid gender', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .post('/patients')
        .send(INVALID_PATIENT_PAYLOADS.invalidGender);

      TestUtils.expectValidationError(response, 'gender');
    });

    it('should fail with invalid phone', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .post('/patients')
        .send(INVALID_PATIENT_PAYLOADS.invalidPhone);

      TestUtils.expectValidationError(response, 'phone');
    });

    it('should fail for unauthorized users', async () => {
      const response = await request(app.getHttpServer())
        .post('/patients')
        .send(VALID_PATIENT_PAYLOAD);

      TestUtils.expectUnauthorized(response);
    });
  });

  describe('GET /patients', () => {
    beforeEach(async () => {
      // Create test patients
      await TestUtils.createTestPatient(context, {
        patientId: 'P001',
        firstName: 'John',
        lastName: 'Doe',
        phone: '1111111111',
        gender: 'male',
      });
      await TestUtils.createTestPatient(context, {
        patientId: 'P002',
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '2222222222',
        gender: 'female',
      });
      await TestUtils.createTestPatient(context, {
        patientId: 'P003',
        firstName: 'Bob',
        lastName: 'Johnson',
        phone: '3333333333',
        gender: 'male',
      });
    });

    it('should return paginated list of patients', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .get('/patients')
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

    it('should search patients by name', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .get('/patients')
        .query({ search: 'John' });

      TestUtils.expectSuccess(response);
      expect(
        response.body.data.items.some(
          (patient: any) => patient.firstName.includes('John') || patient.lastName.includes('John'),
        ),
      ).toBe(true);
    });

    it('should search patients by phone', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .get('/patients')
        .query({ search: '1111111111' });

      TestUtils.expectSuccess(response);
      expect(response.body.data.items.some((patient: any) => patient.phone === '1111111111')).toBe(
        true,
      );
    });

    it('should filter patients by gender', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .get('/patients')
        .query({ gender: 'female' });

      TestUtils.expectSuccess(response);
      expect(response.body.data.items.every((patient: any) => patient.gender === 'female')).toBe(
        true,
      );
    });

    it('should sort patients correctly', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie)
        .get('/patients')
        .query({ sort: 'firstName', order: 'ASC' });

      TestUtils.expectSuccess(response);
      const patients = response.body.data.items;
      for (let i = 1; i < patients.length; i++) {
        expect(patients[i].firstName >= patients[i - 1].firstName).toBe(true);
      }
    });

    it('should fail for unauthorized users', async () => {
      const response = await request(app.getHttpServer()).get('/patients');

      TestUtils.expectUnauthorized(response);
    });
  });

  describe('GET /patients/:id', () => {
    let testPatient: any;

    beforeEach(async () => {
      testPatient = await TestUtils.createTestPatient(context, {
        patientId: 'P001',
        firstName: 'Test',
        lastName: 'Patient',
      });
    });

    it('should return patient by id', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        `/patients/${testPatient.id}`,
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('id', testPatient.id);
      expect(response.body.data).toHaveProperty('patientId', testPatient.patientId);
      expect(response.body.data).toHaveProperty('firstName', testPatient.firstName);
      expect(response.body.data).toHaveProperty('lastName', testPatient.lastName);
    });

    it('should return patient by patient ID', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        `/patients/by-patient-id/${testPatient.patientId}`,
      );

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('id', testPatient.id);
      expect(response.body.data).toHaveProperty('patientId', testPatient.patientId);
    });

    it('should return 404 for non-existent patient', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        `/patients/${fakeId}`,
      );

      TestUtils.expectNotFound(response);
    });

    it('should return 404 for non-existent patient ID', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        '/patients/by-patient-id/NONEXISTENT',
      );

      TestUtils.expectNotFound(response);
    });

    it('should fail with invalid UUID', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        '/patients/invalid-uuid',
      );

      expect(response.status).toBe(400);
    });
  });

  describe('PATCH /patients/:id', () => {
    let testPatient: any;

    beforeEach(async () => {
      testPatient = await TestUtils.createTestPatient(context, {
        patientId: 'P001',
        firstName: 'Test',
        lastName: 'Patient',
        phone: '1234567890',
      });
    });

    it('should update patient information', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Patient',
        phone: '0987654321',
        email: 'updated@test.com',
      };

      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .patch(`/patients/${testPatient.id}`)
        .send(updateData);

      TestUtils.expectSuccess(response);
      expect(response.body.data).toHaveProperty('firstName', 'Updated');
      expect(response.body.data).toHaveProperty('lastName', 'Patient');
      expect(response.body.data).toHaveProperty('phone', '0987654321');
      expect(response.body.data).toHaveProperty('email', 'updated@test.com');
    });

    it('should fail with invalid email format', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .patch(`/patients/${testPatient.id}`)
        .send({ email: 'invalid-email' });

      TestUtils.expectValidationError(response, 'email');
    });

    it('should fail with invalid gender', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .patch(`/patients/${testPatient.id}`)
        .send({ gender: 'invalid' });

      TestUtils.expectValidationError(response, 'gender');
    });

    it('should return 404 for non-existent patient', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .patch(`/patients/${fakeId}`)
        .send({ firstName: 'Test' });

      TestUtils.expectNotFound(response);
    });

    it('should prevent duplicate patient IDs', async () => {
      const _anotherPatient = await TestUtils.createTestPatient(context, {
        patientId: 'P002',
        firstName: 'Another',
        lastName: 'Patient',
      });

      const response = await TestUtils.makeAuthenticatedRequest(app, receptionistUser.authCookie)
        .patch(`/patients/${testPatient.id}`)
        .send({ patientId: 'P002' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('DELETE /patients/:id', () => {
    let testPatient: any;

    beforeEach(async () => {
      testPatient = await TestUtils.createTestPatient(context, {
        patientId: 'P001',
        firstName: 'Test',
        lastName: 'Patient',
      });
    });

    it('should soft delete patient for admin', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).delete(
        `/patients/${testPatient.id}`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');

      // Verify patient is soft deleted (should not appear in normal queries)
      const getResponse = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).get(
        `/patients/${testPatient.id}`,
      );

      TestUtils.expectNotFound(getResponse);
    });

    it('should prevent deletion if patient has active queues', async () => {
      // Create an active queue for the patient
      const doctorUser = await TestUtils.createTestUser(context, TEST_USERS.doctor);
      await TestUtils.createTestQueue(context, {
        status: 'waiting',
        patient: testPatient,
        assignedUser: doctorUser,
      });

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).delete(
        `/patients/${testPatient.id}`,
      );

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('active queue');
    });

    it('should fail for non-admin users', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(
        app,
        receptionistUser.authCookie,
      ).delete(`/patients/${testPatient.id}`);

      TestUtils.expectForbidden(response);
    });

    it('should return 404 for non-existent patient', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, adminUser.authCookie).delete(
        `/patients/${fakeId}`,
      );

      TestUtils.expectNotFound(response);
    });
  });

  describe('GET /patients/:id/visits', () => {
    let testPatient: any;

    beforeEach(async () => {
      testPatient = await TestUtils.createTestPatient(context, {
        patientId: 'P001',
        firstName: 'Test',
        lastName: 'Patient',
      });
    });

    it('should return patient visits', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        `/patients/${testPatient.id}/visits`,
      );

      // This might return empty array if no visits exist, which is fine
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should return 404 for non-existent patient', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        `/patients/${fakeId}/visits`,
      );

      TestUtils.expectNotFound(response);
    });
  });

  describe('GET /patients/:id/queue-history', () => {
    let testPatient: any;

    beforeEach(async () => {
      testPatient = await TestUtils.createTestPatient(context, {
        patientId: 'P001',
        firstName: 'Test',
        lastName: 'Patient',
      });

      // Create some queue history
      const doctor = await TestUtils.createTestUser(context, TEST_USERS.doctor);
      await TestUtils.createTestQueue(context, {
        status: 'completed',
        patient: testPatient,
        assignedUser: doctor,
      });
    });

    it('should return patient queue history', async () => {
      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        `/patients/${testPatient.id}/queue-history`,
      );

      TestUtils.expectSuccess(response);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data.every((queue: any) => queue.patientId === testPatient.id)).toBe(
        true,
      );
    });

    it('should return empty array for patient with no queue history', async () => {
      const newPatient = await TestUtils.createTestPatient(context, {
        patientId: 'P002',
        firstName: 'New',
        lastName: 'Patient',
      });

      const response = await TestUtils.makeAuthenticatedRequest(app, doctorUser.authCookie).get(
        `/patients/${newPatient.id}/queue-history`,
      );

      TestUtils.expectSuccess(response);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(0);
    });
  });
});
