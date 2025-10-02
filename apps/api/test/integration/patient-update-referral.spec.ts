import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { Patient } from '../../src/db/entities/patient.entity';
import { ReferralTracking } from '../../src/db/entities/referral-tracking.entity';
import { REFERRAL_CONSTANTS } from '../../src/common/constants/referral.constants';

describe('Patient Update with Referrer (Integration Test)', () => {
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

  describe('Retroactive referral addition', () => {
    it('should add referrer to existing patient and award points retroactively', async () => {
      // This test will initially fail because referral logic doesn't exist yet
      const patientRepo = dataSource.getRepository(Patient);

      // Create referring patient
      const referringPatient = patientRepo.create({
        firstName: 'Retro',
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

      // Create existing patient without referrer
      const existingPatient = patientRepo.create({
        firstName: 'Existing',
        lastName: 'Patient',
        patientId: 'P002',
        phoneNumber: '+1987654321',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'female',
        address: '456 Oak Ave',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(existingPatient);

      // Update existing patient to add referrer
      const updateData = {
        referredBy: referringPatient.id,
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${existingPatient.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.referredBy).toBe(referringPatient.id);

      // Verify referring patient got points retroactively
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
          referredPatientId: existingPatient.id,
        },
      });

      expect(trackingRecord).toBeDefined();
      expect(trackingRecord!.pointsAwarded).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
    });

    it('should update patient details and add referrer simultaneously', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create referring patient
      const referringPatient = patientRepo.create({
        firstName: 'Multi',
        lastName: 'Referrer',
        patientId: 'P003',
        phoneNumber: '+1111111111',
        dateOfBirth: new Date('1975-01-01'),
        gender: 'male',
        address: '789 Pine St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referringPatient);

      // Create existing patient
      const existingPatient = patientRepo.create({
        firstName: 'Original',
        lastName: 'Name',
        patientId: 'P004',
        phoneNumber: '+2222222222',
        dateOfBirth: new Date('1985-01-01'),
        gender: 'female',
        address: '321 Elm St',
        city: 'Old City',
        state: 'OS',
        postalCode: '54321',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(existingPatient);

      // Update patient with new details and referrer
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        city: 'New City',
        state: 'NS',
        referredBy: referringPatient.id,
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${existingPatient.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Updated');
      expect(response.body.data.city).toBe('New City');
      expect(response.body.data.state).toBe('NS');
      expect(response.body.data.referredBy).toBe(referringPatient.id);

      // Verify referrer got points
      const updatedReferrer = await patientRepo.findOne({
        where: { id: referringPatient.id },
      });

      expect(updatedReferrer!.referralPoints).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
      expect(updatedReferrer!.totalReferrals).toBe(1);
    });

    it('should prevent adding referrer if patient already has one', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create two referring patients
      const firstReferrer = patientRepo.create({
        firstName: 'First',
        lastName: 'Referrer',
        patientId: 'P005',
        phoneNumber: '+3333333333',
        dateOfBirth: new Date('1970-01-01'),
        gender: 'male',
        address: '111 First St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(firstReferrer);

      const secondReferrer = patientRepo.create({
        firstName: 'Second',
        lastName: 'Referrer',
        patientId: 'P006',
        phoneNumber: '+4444444444',
        dateOfBirth: new Date('1980-01-01'),
        gender: 'female',
        address: '222 Second St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(secondReferrer);

      // Create patient with first referrer
      const patientWithReferrer = patientRepo.create({
        firstName: 'Already',
        lastName: 'Referred',
        patientId: 'P007',
        phoneNumber: '+5555555555',
        dateOfBirth: new Date('1995-01-01'),
        gender: 'male',
        address: '333 Third St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: firstReferrer.id,
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(patientWithReferrer);

      // Attempt to change referrer
      const updateData = {
        referredBy: secondReferrer.id,
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${patientWithReferrer.id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already has a referrer');
    });

    it('should prevent self-referral in update', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create existing patient
      const existingPatient = patientRepo.create({
        firstName: 'Self',
        lastName: 'Update',
        patientId: 'P008',
        phoneNumber: '+6666666666',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'female',
        address: '444 Fourth St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(existingPatient);

      // Attempt self-referral
      const updateData = {
        referredBy: existingPatient.id,
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${existingPatient.id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('cannot refer themselves');
    });

    it('should validate referrer exists before updating', async () => {
      const patientRepo = dataSource.getRepository(Patient);

      // Create existing patient
      const existingPatient = patientRepo.create({
        firstName: 'Invalid',
        lastName: 'Update',
        patientId: 'P009',
        phoneNumber: '+7777777777',
        dateOfBirth: new Date('1988-01-01'),
        gender: 'male',
        address: '555 Fifth St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(existingPatient);

      // Attempt to add non-existent referrer
      const updateData = {
        referredBy: '999e9999-e99b-99d9-a999-999999999999',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/patients/${existingPatient.id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Referring patient not found');
    });

    it('should handle patient not found for update', async () => {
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
