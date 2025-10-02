import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('GET /api/patients/search (Contract Test)', () => {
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

  describe('Patient search for referrer selection', () => {
    it('should return search results for valid query', async () => {
      // This test will initially fail because search endpoint doesn't exist yet
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'John' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination).toHaveProperty('total');
      expect(response.body.pagination).toHaveProperty('limit');
      expect(response.body.pagination).toHaveProperty('offset');
      expect(response.body.pagination).toHaveProperty('hasMore');

      // Validate structure of search results
      if (response.body.data.length > 0) {
        const patient = response.body.data[0];
        expect(patient).toHaveProperty('id');
        expect(patient).toHaveProperty('patientId');
        expect(patient).toHaveProperty('firstName');
        expect(patient).toHaveProperty('lastName');
        expect(patient).toHaveProperty('phoneNumber');
        expect(patient).toHaveProperty('referralPoints');
        expect(patient).toHaveProperty('totalReferrals');
        expect(patient).toHaveProperty('isActive');
      }
    });

    it('should search by phone number', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: '+1234567890' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should search by patient ID', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'P001234' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should exclude specified patient from results', async () => {
      const excludeId = '123e4567-e89b-12d3-a456-426614174000';
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({
          q: 'John',
          excludeId: excludeId,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);

      // Verify excluded patient is not in results
      const foundExcluded = response.body.data.find((patient: any) => patient.id === excludeId);
      expect(foundExcluded).toBeUndefined();
    });

    it('should respect pagination limits', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({
          q: 'Test',
          limit: 5,
          offset: 0,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(5);
      expect(response.body.pagination.limit).toBe(5);
      expect(response.body.pagination.offset).toBe(0);
    });

    it('should return empty results for no matches', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'NonExistentPatientXYZ' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
    });

    it('should reject query shorter than minimum length', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'A' }) // Only 1 character
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('at least 2 characters');
    });

    it('should reject query longer than maximum length', async () => {
      const longQuery = 'A'.repeat(101); // 101 characters
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: longQuery })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('validation');
    });

    it('should require query parameter', async () => {
      const response = await request(app.getHttpServer()).get('/api/patients/search').expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('query');
    });

    it('should require authentication', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'John' })
        .set('Authorization', '') // No valid token
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should validate limit parameter bounds', async () => {
      // Test exceeding maximum limit
      const response1 = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({
          q: 'Test',
          limit: 51, // Over maximum of 50
        })
        .expect(400);

      expect(response1.body.success).toBe(false);

      // Test zero limit
      const response2 = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({
          q: 'Test',
          limit: 0,
        })
        .expect(400);

      expect(response2.body.success).toBe(false);
    });
  });
});
