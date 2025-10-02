import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { Patient } from '../../src/db/entities/patient.entity';
import { ReferralTracking } from '../../src/db/entities/referral-tracking.entity';
import { REFERRAL_CONSTANTS } from '../../src/common/constants/referral.constants';

describe('Referral Statistics (Integration Test)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    dataSource = app.get(DataSource);
    await app.init();
  });

  afterEach(async () => {
    // Clean up test data
    await dataSource.getRepository(ReferralTracking).delete({});
    await dataSource.getRepository(Patient).delete({});
    await app.close();
  });

  describe('Comprehensive referral statistics', () => {
    it('should return complete referral stats for patient with referrals', async () => {
      // This test will initially fail because statistics endpoint doesn't exist yet
      const patientRepo = dataSource.getRepository(Patient);
      const referralRepo = dataSource.getRepository(ReferralTracking);

      // Create referring patient (who referred our main patient)
      const originalReferrer = patientRepo.create({
        firstName: 'Original',
        lastName: 'Referrer',
        patientId: 'P001',
        phoneNumber: '+1111111111',
        dateOfBirth: new Date('1970-01-01'),
        gender: 'male',
        address: '111 First St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
        totalReferrals: 1,
      });
      await patientRepo.save(originalReferrer);

      // Create main patient (who was referred and has made referrals)
      const mainPatient = patientRepo.create({
        firstName: 'Main',
        lastName: 'Patient',
        patientId: 'P002',
        phoneNumber: '+2222222222',
        dateOfBirth: new Date('1980-01-01'),
        gender: 'female',
        address: '222 Second St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: originalReferrer.id,
        referralPoints: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL * 2,
        totalReferrals: 2,
      });
      await patientRepo.save(mainPatient);

      // Create patients referred by main patient
      const referredPatient1 = patientRepo.create({
        firstName: 'Referred',
        lastName: 'One',
        patientId: 'P003',
        phoneNumber: '+3333333333',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'male',
        address: '333 Third St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: mainPatient.id,
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referredPatient1);

      const referredPatient2 = patientRepo.create({
        firstName: 'Referred',
        lastName: 'Two',
        patientId: 'P004',
        phoneNumber: '+4444444444',
        dateOfBirth: new Date('1995-01-01'),
        gender: 'female',
        address: '444 Fourth St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: mainPatient.id,
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referredPatient2);

      // Create referral tracking records
      const tracking1 = referralRepo.create({
        referringPatientId: originalReferrer.id,
        referredPatientId: mainPatient.id,
        pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      });
      await referralRepo.save(tracking1);

      const tracking2 = referralRepo.create({
        referringPatientId: mainPatient.id,
        referredPatientId: referredPatient1.id,
        pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      });
      await referralRepo.save(tracking2);

      const tracking3 = referralRepo.create({
        referringPatientId: mainPatient.id,
        referredPatientId: referredPatient2.id,
        pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      });
      await referralRepo.save(tracking3);

      // Get referral statistics
      const response = await request(app.getHttpServer())
        .get(`/api/patients/${mainPatient.id}/referral-stats`)
        .expect(200);

      expect(response.body.success).toBe(true);
      const stats = response.body.data;

      // Verify main statistics
      expect(stats.patientId).toBe(mainPatient.id);
      expect(stats.referralPoints).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL * 2);
      expect(stats.totalReferrals).toBe(2);

      // Verify referredBy information
      expect(stats.referredBy).toBeDefined();
      expect(stats.referredBy.id).toBe(originalReferrer.id);
      expect(stats.referredBy.firstName).toBe('Original');
      expect(stats.referredBy.lastName).toBe('Referrer');

      // Verify referred patients
      expect(stats.referredPatients).toHaveLength(2);
      expect(stats.referredPatients[0]).toHaveProperty('firstName');
      expect(stats.referredPatients[0]).toHaveProperty(
        'pointsAwarded',
        REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      );
      expect(stats.referredPatients[0]).toHaveProperty('referralDate');

      // Verify referral history
      expect(stats.referralHistory).toHaveLength(2);
      expect(stats.referralHistory[0]).toHaveProperty(
        'pointsAwarded',
        REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      );
      expect(stats.referralHistory[0]).toHaveProperty('referralDate');
      expect(stats.referralHistory[0]).toHaveProperty('referredPatientName');
    });

    it('should return empty stats for patient with no referrals', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create patient with no referrals
      const isolatedPatient = patientRepo.create({
        firstName: 'Isolated',
        lastName: 'Patient',
        patientId: 'P005',
        phoneNumber: '+5555555555',
        dateOfBirth: new Date('1985-01-01'),
        gender: 'male',
        address: '555 Fifth St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(isolatedPatient);

      const response = await request(app.getHttpServer())
        .get(`/api/patients/${isolatedPatient.id}/referral-stats`)
        .expect(200);

      expect(response.body.success).toBe(true);
      const stats = response.body.data;

      expect(stats.patientId).toBe(isolatedPatient.id);
      expect(stats.referralPoints).toBe(0);
      expect(stats.totalReferrals).toBe(0);
      expect(stats.referredBy).toBeNull();
      expect(stats.referredPatients).toEqual([]);
      expect(stats.referralHistory).toEqual([]);
    });

    it('should return stats for patient who was referred but made no referrals', async () => {
      const patientRepo = dataSource.getRepository(Patient);
      const referralRepo = dataSource.getRepository(ReferralTracking);

      // Create referring patient
      const referrer = patientRepo.create({
        firstName: 'Only',
        lastName: 'Referrer',
        patientId: 'P006',
        phoneNumber: '+6666666666',
        dateOfBirth: new Date('1975-01-01'),
        gender: 'female',
        address: '666 Sixth St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
        totalReferrals: 1,
      });
      await patientRepo.save(referrer);

      // Create referred patient who hasn't made referrals
      const referredOnly = patientRepo.create({
        firstName: 'Referred',
        lastName: 'Only',
        patientId: 'P007',
        phoneNumber: '+7777777777',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'male',
        address: '777 Seventh St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: referrer.id,
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referredOnly);

      // Create tracking record
      const tracking = referralRepo.create({
        referringPatientId: referrer.id,
        referredPatientId: referredOnly.id,
        pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      });
      await referralRepo.save(tracking);

      const response = await request(app.getHttpServer())
        .get(`/api/patients/${referredOnly.id}/referral-stats`)
        .expect(200);

      expect(response.body.success).toBe(true);
      const stats = response.body.data;

      expect(stats.patientId).toBe(referredOnly.id);
      expect(stats.referralPoints).toBe(0);
      expect(stats.totalReferrals).toBe(0);
      expect(stats.referredBy).toBeDefined();
      expect(stats.referredBy.id).toBe(referrer.id);
      expect(stats.referredPatients).toEqual([]);
      expect(stats.referralHistory).toEqual([]);
    });

    it('should handle patient search functionality', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create multiple patients for search testing
      const patients = [
        {
          firstName: 'John',
          lastName: 'Doe',
          patientId: 'P010',
          phoneNumber: '+1000000001',
        },
        {
          firstName: 'Jane',
          lastName: 'Smith',
          patientId: 'P011',
          phoneNumber: '+1000000002',
        },
        {
          firstName: 'Bob',
          lastName: 'Johnson',
          patientId: 'P012',
          phoneNumber: '+1000000003',
        },
      ];

      for (const patientData of patients) {
        const patient = patientRepo.create({
          ...patientData,
          dateOfBirth: new Date('1980-01-01'),
          gender: 'male',
          address: '100 Test St',
          city: 'Test City',
          state: 'TS',
          postalCode: '12345',
          country: 'Test Country',
          referralPoints: 0,
          totalReferrals: 0,
        });
        await patientRepo.save(patient);
      }

      // Test search by name
      const nameSearchResponse = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'John' })
        .expect(200);

      expect(nameSearchResponse.body.success).toBe(true);
      expect(nameSearchResponse.body.data.length).toBeGreaterThan(0);

      // Test search by phone
      const phoneSearchResponse = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: '+1000000001' })
        .expect(200);

      expect(phoneSearchResponse.body.success).toBe(true);
      expect(phoneSearchResponse.body.data.length).toBeGreaterThan(0);

      // Test search by patient ID
      const idSearchResponse = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'P010' })
        .expect(200);

      expect(idSearchResponse.body.success).toBe(true);
      expect(idSearchResponse.body.data.length).toBeGreaterThan(0);

      // Test pagination
      const paginatedResponse = await request(app.getHttpServer())
        .get('/api/patients/search')
        .query({ q: 'Test', limit: 2, offset: 0 })
        .expect(200);

      expect(paginatedResponse.body.success).toBe(true);
      expect(paginatedResponse.body.data.length).toBeLessThanOrEqual(2);
      expect(paginatedResponse.body.pagination).toBeDefined();
    });
  });
});
