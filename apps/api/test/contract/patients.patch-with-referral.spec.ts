import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('PATCH /api/patients/:id with referredBy (Contract Test)', () => {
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

  describe('Patient update with referral', () => {
    it('should add referrer to existing patient', async () => {
      // This test will initially fail because referredBy field doesn't exist yet
      const patientId = '123e4567-e89b-12d3-a456-426614174001';
      const updateData = {
        referredBy: '123e4567-e89b-12d3-a456-426614174000',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${patientId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id', patientId);
      expect(response.body.data).toHaveProperty('referredBy', updateData.referredBy);
    });

    it('should update patient details and add referrer', async () => {
      const patientId = '123e4567-e89b-12d3-a456-426614174002';
      const updateData = {
        firstName: 'UpdatedFirst',
        lastName: 'UpdatedLast',
        referredBy: '123e4567-e89b-12d3-a456-426614174000',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${patientId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('firstName', updateData.firstName);
      expect(response.body.data).toHaveProperty('lastName', updateData.lastName);
      expect(response.body.data).toHaveProperty('referredBy', updateData.referredBy);
    });

    it('should reject self-referral in update', async () => {
      const patientId = '123e4567-e89b-12d3-a456-426614174003';
      const updateData = {
        referredBy: patientId, // Self-reference
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${patientId}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('cannot refer themselves');
    });

    it('should reject invalid referrer UUID in update', async () => {
      const patientId = '123e4567-e89b-12d3-a456-426614174004';
      const updateData = {
        referredBy: 'invalid-uuid',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${patientId}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('validation');
    });

    it('should reject non-existent referrer in update', async () => {
      const patientId = '123e4567-e89b-12d3-a456-426614174005';
      const updateData = {
        referredBy: '999e9999-e99b-99d9-a999-999999999999',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${patientId}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Referring patient not found');
    });

    it('should handle patient not found', async () => {
      const nonExistentPatientId = '999e9999-e99b-99d9-a999-999999999999';
      const updateData = {
        referredBy: '123e4567-e89b-12d3-a456-426614174000',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${nonExistentPatientId}`)
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });
});
