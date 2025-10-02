import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('POST /api/patients with referredBy (Contract Test)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('Patient creation with referral', () => {
    it('should create patient with valid referrer', async () => {
      // This test will initially fail because referredBy field doesn't exist yet
      const patientData = {
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '+1234567890',
        email: 'john.doe@example.com',
        dateOfBirth: '1990-01-01',
        gender: 'male',
        address: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        postalCode: '12345',
        country: 'USA',
        referredBy: '123e4567-e89b-12d3-a456-426614174000',
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(patientData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('referredBy', patientData.referredBy);
      expect(response.body.data).toHaveProperty('referralPoints', 0);
      expect(response.body.data).toHaveProperty('totalReferrals', 0);
    });

    it('should create patient without referrer', async () => {
      const patientData = {
        firstName: 'Jane',
        lastName: 'Smith',
        phoneNumber: '+1987654321',
        email: 'jane.smith@example.com',
        dateOfBirth: '1985-05-15',
        gender: 'female',
        address: '456 Oak Ave',
        city: 'Otherville',
        state: 'NY',
        postalCode: '67890',
        country: 'USA',
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(patientData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.referredBy).toBeNull();
      expect(response.body.data).toHaveProperty('referralPoints', 0);
      expect(response.body.data).toHaveProperty('totalReferrals', 0);
    });

    it('should reject self-referral', async () => {
      const patientData = {
        firstName: 'Bob',
        lastName: 'Wilson',
        phoneNumber: '+1555555555',
        email: 'bob.wilson@example.com',
        dateOfBirth: '1980-03-20',
        gender: 'male',
        address: '789 Pine St',
        city: 'Somewhere',
        state: 'TX',
        postalCode: '54321',
        country: 'USA',
        referredBy: 'self-reference-will-be-detected',
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(patientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('cannot refer themselves');
    });

    it('should reject invalid referrer UUID', async () => {
      const patientData = {
        firstName: 'Alice',
        lastName: 'Johnson',
        phoneNumber: '+1666666666',
        email: 'alice.johnson@example.com',
        dateOfBirth: '1992-08-10',
        gender: 'female',
        address: '321 Elm St',
        city: 'Elsewhere',
        state: 'FL',
        postalCode: '98765',
        country: 'USA',
        referredBy: 'invalid-uuid',
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(patientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('validation');
    });

    it('should reject non-existent referrer', async () => {
      const patientData = {
        firstName: 'Charlie',
        lastName: 'Brown',
        phoneNumber: '+1777777777',
        email: 'charlie.brown@example.com',
        dateOfBirth: '1988-12-25',
        gender: 'male',
        address: '654 Maple Ave',
        city: 'Nowhere',
        state: 'WA',
        postalCode: '13579',
        country: 'USA',
        referredBy: '999e9999-e99b-99d9-a999-999999999999',
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(patientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Referring patient not found');
    });
  });
});
