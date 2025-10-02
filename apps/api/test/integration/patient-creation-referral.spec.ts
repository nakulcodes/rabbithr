import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { Patient } from '../../src/db/entities/patient.entity';
import { ReferralTracking } from '../../src/db/entities/referral-tracking.entity';
import { REFERRAL_CONSTANTS } from '../../src/common/constants/referral.constants';

describe('Patient Creation with Referrer (Integration Test)', () => {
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

  describe('Complete referral workflow', () => {
    it('should create patient with referrer and award points', async () => {
      // This test will initially fail because referral logic doesn't exist yet
      const patientRepo = dataSource.getRepository(Patient);

      // Create referring patient first
      const referringPatient = patientRepo.create({
        firstName: 'John',
        lastName: 'Referrer',
        patientId: 'P001',
        phoneNumber: '+1234567890',
        dateOfBirth: new Date('1980-01-01'),
        gender: 'male',
        address: '123 Main St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referringPatient);

      // Create new patient via API with referrer
      const newPatientData = {
        firstName: 'Jane',
        lastName: 'Referred',
        phoneNumber: '+1987654321',
        email: 'jane.referred@example.com',
        dateOfBirth: '1990-01-01',
        gender: 'female',
        address: '456 Oak Ave',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: referringPatient.id,
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(newPatientData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.referredBy).toBe(referringPatient.id);

      // Verify referring patient got points
      const updatedReferrer = await patientRepo.findOne({
        where: { id: referringPatient.id },
      });

      expect(updatedReferrer!.referralPoints).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
      expect(updatedReferrer!.totalReferrals).toBe(1);

      // Verify referral tracking was created
      const referralRepo = dataSource.getRepository(ReferralTracking);
      const trackingRecord = await referralRepo.findOne({
        where: {
          referringPatientId: referringPatient.id,
          referredPatientId: response.body.data.id,
        },
      });

      expect(trackingRecord).toBeDefined();
      expect(trackingRecord!.pointsAwarded).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
    });

    it('should handle patient creation without referrer', async () => {
      const newPatientData = {
        firstName: 'Bob',
        lastName: 'NoReferrer',
        phoneNumber: '+1555555555',
        email: 'bob.noreferrer@example.com',
        dateOfBirth: '1985-05-15',
        gender: 'male',
        address: '789 Pine St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(newPatientData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.referredBy).toBeNull();
      expect(response.body.data.referralPoints).toBe(0);
      expect(response.body.data.totalReferrals).toBe(0);

      // Verify no referral tracking was created
      const referralRepo = dataSource.getRepository(ReferralTracking);
      const trackingCount = await referralRepo.count({
        where: { referredPatientId: response.body.data.id },
      });

      expect(trackingCount).toBe(0);
    });

    it('should prevent self-referral during creation', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create a patient first
      const existingPatient = patientRepo.create({
        firstName: 'Self',
        lastName: 'Referrer',
        patientId: 'P002',
        phoneNumber: '+1666666666',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'male',
        address: '321 Elm St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(existingPatient);

      // Attempt to create another patient with self-referral logic
      // This would be handled in the service layer validation
      const newPatientData = {
        firstName: 'Another',
        lastName: 'Patient',
        phoneNumber: '+1777777777',
        email: 'another.patient@example.com',
        dateOfBirth: '1995-03-20',
        gender: 'female',
        address: '654 Maple Ave',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: 'same-as-patient-id', // This will be validated in service
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(newPatientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('cannot refer themselves');
    });

    it('should validate referrer exists before creating patient', async () => {
      const newPatientData = {
        firstName: 'Invalid',
        lastName: 'Referrer',
        phoneNumber: '+1888888888',
        email: 'invalid.referrer@example.com',
        dateOfBirth: '1992-08-10',
        gender: 'female',
        address: '987 Oak St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: '999e9999-e99b-99d9-a999-999999999999', // Non-existent UUID
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(newPatientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Referring patient not found');
    });

    it('should create patient atomically with referral tracking', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create referring patient
      const referringPatient = patientRepo.create({
        firstName: 'Atomic',
        lastName: 'Referrer',
        patientId: 'P003',
        phoneNumber: '+1999999999',
        dateOfBirth: new Date('1975-01-01'),
        gender: 'male',
        address: '111 Test Blvd',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referringPatient);

      // Create new patient with referrer
      const newPatientData = {
        firstName: 'Atomic',
        lastName: 'Referred',
        phoneNumber: '+1000000000',
        email: 'atomic.referred@example.com',
        dateOfBirth: '1993-12-25',
        gender: 'female',
        address: '222 Test Ave',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: referringPatient.id,
      };

      const response = await request(app.getHttpServer())
        .post('/api/patients')
        .send(newPatientData)
        .expect(201);

      // Verify all operations completed atomically
      const referralRepo = dataSource.getRepository(ReferralTracking);

      // Check patient was created
      const createdPatient = await patientRepo.findOne({
        where: { id: response.body.data.id },
      });
      expect(createdPatient).toBeDefined();
      expect(createdPatient!.referredBy).toBe(referringPatient.id);

      // Check referrer got points
      const updatedReferrer = await patientRepo.findOne({
        where: { id: referringPatient.id },
      });
      expect(updatedReferrer!.referralPoints).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
      expect(updatedReferrer!.totalReferrals).toBe(1);

      // Check tracking record exists
      const trackingRecord = await referralRepo.findOne({
        where: {
          referringPatientId: referringPatient.id,
          referredPatientId: response.body.data.id,
        },
      });
      expect(trackingRecord).toBeDefined();
    });
  });
});
