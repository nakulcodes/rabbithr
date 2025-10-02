import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('GET /api/patients/:id/referral-stats (Contract Test)', () => {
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

  describe('Patient referral statistics', () => {
    it('should return referral stats for patient with referrals', async () => {
      // This test will initially fail because endpoint doesn't exist yet
      const patientId = '123e4567-e89b-12d3-a456-426614174000';

      const response = await request(app.getHttpServer())
        .get(`/api/patients/${patientId}/referral-stats`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('patientId', patientId);
      expect(response.body.data).toHaveProperty('referralPoints');
      expect(response.body.data).toHaveProperty('totalReferrals');
      expect(response.body.data).toHaveProperty('referredBy');
      expect(response.body.data).toHaveProperty('referredPatients');
      expect(response.body.data).toHaveProperty('referralHistory');

      // Validate structure of referredBy when not null
      if (response.body.data.referredBy) {
        expect(response.body.data.referredBy).toHaveProperty('id');
        expect(response.body.data.referredBy).toHaveProperty('patientId');
        expect(response.body.data.referredBy).toHaveProperty('firstName');
        expect(response.body.data.referredBy).toHaveProperty('lastName');
        expect(response.body.data.referredBy).toHaveProperty('phoneNumber');
      }

      // Validate structure of referredPatients array
      expect(Array.isArray(response.body.data.referredPatients)).toBe(true);
      if (response.body.data.referredPatients.length > 0) {
        const referredPatient = response.body.data.referredPatients[0];
        expect(referredPatient).toHaveProperty('id');
        expect(referredPatient).toHaveProperty('patientId');
        expect(referredPatient).toHaveProperty('firstName');
        expect(referredPatient).toHaveProperty('lastName');
        expect(referredPatient).toHaveProperty('pointsAwarded');
        expect(referredPatient).toHaveProperty('referralDate');
      }

      // Validate structure of referralHistory array
      expect(Array.isArray(response.body.data.referralHistory)).toBe(true);
      if (response.body.data.referralHistory.length > 0) {
        const historyEntry = response.body.data.referralHistory[0];
        expect(historyEntry).toHaveProperty('pointsAwarded');
        expect(historyEntry).toHaveProperty('referralDate');
        expect(historyEntry).toHaveProperty('referredPatientName');
      }
    });

    it('should return empty stats for patient with no referrals', async () => {
      const patientId = '123e4567-e89b-12d3-a456-426614174001';

      const response = await request(app.getHttpServer())
        .get(`/api/patients/${patientId}/referral-stats`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('patientId', patientId);
      expect(response.body.data).toHaveProperty('referralPoints', 0);
      expect(response.body.data).toHaveProperty('totalReferrals', 0);
      expect(response.body.data.referredBy).toBeNull();
      expect(response.body.data.referredPatients).toEqual([]);
      expect(response.body.data.referralHistory).toEqual([]);
    });

    it('should handle patient not found', async () => {
      const nonExistentPatientId = '999e9999-e99b-99d9-a999-999999999999';

      const response = await request(app.getHttpServer())
        .get(`/api/patients/${nonExistentPatientId}/referral-stats`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });

    it('should require valid UUID format', async () => {
      const invalidPatientId = 'invalid-uuid';

      const response = await request(app.getHttpServer())
        .get(`/api/patients/${invalidPatientId}/referral-stats`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('validation');
    });

    it('should require authentication', async () => {
      const patientId = '123e4567-e89b-12d3-a456-426614174000';

      const response = await request(app.getHttpServer())
        .get(`/api/patients/${patientId}/referral-stats`)
        .set('Authorization', '') // No valid token
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
