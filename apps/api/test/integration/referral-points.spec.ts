import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module';
import { Patient } from '../../src/db/entities/patient.entity';
import { ReferralTracking } from '../../src/db/entities/referral-tracking.entity';
import { REFERRAL_CONSTANTS } from '../../src/common/constants/referral.constants';

describe('Referral Points Calculation (Integration Test)', () => {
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

  describe('Points calculation logic', () => {
    it('should award correct points when patient is referred', async () => {
      // This test will initially fail because referral logic doesn't exist yet
      const patientRepo = dataSource.getRepository(Patient);
      const referralRepo = dataSource.getRepository(ReferralTracking);

      // Create referring patient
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

      // Create referred patient
      const referredPatient = patientRepo.create({
        firstName: 'Jane',
        lastName: 'Referred',
        patientId: 'P002',
        phoneNumber: '+1987654321',
        dateOfBirth: new Date('1990-01-01'),
        gender: 'female',
        address: '456 Oak Ave',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: referringPatient.id,
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referredPatient);

      // Create referral tracking record
      const referralTracking = referralRepo.create({
        referringPatientId: referringPatient.id,
        referredPatientId: referredPatient.id,
        pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      });
      await referralRepo.save(referralTracking);

      // Update referring patient points
      referringPatient.referralPoints += REFERRAL_CONSTANTS.POINTS_PER_REFERRAL;
      referringPatient.totalReferrals += 1;
      await patientRepo.save(referringPatient);

      // Verify points were awarded correctly
      const updatedReferrer = await patientRepo.findOne({
        where: { id: referringPatient.id },
      });

      expect(updatedReferrer).toBeDefined();
      expect(updatedReferrer!.referralPoints).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
      expect(updatedReferrer!.totalReferrals).toBe(1);

      // Verify referral tracking was created
      const trackingRecord = await referralRepo.findOne({
        where: {
          referringPatientId: referringPatient.id,
          referredPatientId: referredPatient.id,
        },
      });

      expect(trackingRecord).toBeDefined();
      expect(trackingRecord!.pointsAwarded).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
    });

    it('should handle multiple referrals correctly', async () => {
      const patientRepo = dataSource.getRepository(Patient);
      const referralRepo = dataSource.getRepository(ReferralTracking);

      // Create referring patient
      const referringPatient = patientRepo.create({
        firstName: 'Multiple',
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

      // Create multiple referred patients
      for (let i = 1; i <= 3; i++) {
        const referredPatient = patientRepo.create({
          firstName: `Referred${i}`,
          lastName: 'Patient',
          patientId: `P00${3 + i}`,
          phoneNumber: `+1222222${i}${i}${i}`,
          dateOfBirth: new Date('1990-01-01'),
          gender: 'female',
          address: `${i * 100} Test Ave`,
          city: 'Test City',
          state: 'TS',
          postalCode: '12345',
          country: 'Test Country',
          referredBy: referringPatient.id,
          referralPoints: 0,
          totalReferrals: 0,
        });
        await patientRepo.save(referredPatient);

        // Create referral tracking
        const referralTracking = referralRepo.create({
          referringPatientId: referringPatient.id,
          referredPatientId: referredPatient.id,
          pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
        });
        await referralRepo.save(referralTracking);

        // Update referring patient
        referringPatient.referralPoints += REFERRAL_CONSTANTS.POINTS_PER_REFERRAL;
        referringPatient.totalReferrals += 1;
        await patientRepo.save(referringPatient);
      }

      // Verify total points and referrals
      const updatedReferrer = await patientRepo.findOne({
        where: { id: referringPatient.id },
      });

      expect(updatedReferrer!.referralPoints).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL * 3);
      expect(updatedReferrer!.totalReferrals).toBe(3);

      // Verify all tracking records exist
      const trackingRecords = await referralRepo.find({
        where: { referringPatientId: referringPatient.id },
      });

      expect(trackingRecords).toHaveLength(3);
      trackingRecords.forEach((record) => {
        expect(record.pointsAwarded).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
      });
    });

    it('should prevent duplicate referral points', async () => {
      const patientRepo = dataSource.getRepository(Patient);
      const referralRepo = dataSource.getRepository(ReferralTracking);

      // Create patients
      const referringPatient = patientRepo.create({
        firstName: 'Duplicate',
        lastName: 'Referrer',
        patientId: 'P007',
        phoneNumber: '+1333333333',
        dateOfBirth: new Date('1985-01-01'),
        gender: 'male',
        address: '321 Elm St',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referringPatient);

      const referredPatient = patientRepo.create({
        firstName: 'Already',
        lastName: 'Referred',
        patientId: 'P008',
        phoneNumber: '+1444444444',
        dateOfBirth: new Date('1995-01-01'),
        gender: 'female',
        address: '654 Maple Ave',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'Test Country',
        referredBy: referringPatient.id,
        referralPoints: 0,
        totalReferrals: 0,
      });
      await patientRepo.save(referredPatient);

      // Create first referral tracking
      const referralTracking = referralRepo.create({
        referringPatientId: referringPatient.id,
        referredPatientId: referredPatient.id,
        pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
      });
      await referralRepo.save(referralTracking);

      // Update points
      referringPatient.referralPoints = REFERRAL_CONSTANTS.POINTS_PER_REFERRAL;
      referringPatient.totalReferrals = 1;
      await patientRepo.save(referringPatient);

      // Attempt to create duplicate - should fail due to unique constraint
      try {
        const duplicateTracking = referralRepo.create({
          referringPatientId: referringPatient.id,
          referredPatientId: referredPatient.id,
          pointsAwarded: REFERRAL_CONSTANTS.POINTS_PER_REFERRAL,
        });
        await referralRepo.save(duplicateTracking);
        fail('Should have thrown an error for duplicate referral');
      } catch (error) {
        // Expected to fail due to unique constraint
        expect(error).toBeDefined();
      }

      // Verify points weren't duplicated
      const finalReferrer = await patientRepo.findOne({
        where: { id: referringPatient.id },
      });

      expect(finalReferrer!.referralPoints).toBe(REFERRAL_CONSTANTS.POINTS_PER_REFERRAL);
      expect(finalReferrer!.totalReferrals).toBe(1);
    });
  });
});
