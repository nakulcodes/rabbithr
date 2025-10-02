import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BaseRepository } from './base.repository';
import { ReferralTracking } from '../entities/referral-tracking.entity';

@Injectable()
export class ReferralTrackingRepository extends BaseRepository<ReferralTracking> {
  constructor(
    @InjectRepository(ReferralTracking)
    private readonly referralTrackingRepository: Repository<ReferralTracking>,
  ) {
    super(referralTrackingRepository);
  }

  /**
   * Find all referrals made by a specific patient
   */
  async findByReferringPatient(patientId: string): Promise<ReferralTracking[]> {
    return this.findAll({
      where: { referringPatientId: patientId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Find referral record for a specific referred patient
   */
  async findByReferredPatient(patientId: string): Promise<ReferralTracking | null> {
    return this.findOne({
      where: { referredPatientId: patientId },
    });
  }

  /**
   * Get referral statistics for a patient
   */
  async getReferralStats(patientId: string) {
    // Get referrals made by this patient
    const referralsMade = await this.findByReferringPatient(patientId);

    // Get who referred this patient
    const referralReceived = await this.findByReferredPatient(patientId);

    return {
      referralsMade,
      referralReceived,
      totalPointsEarned: referralsMade.reduce((sum, ref) => sum + ref.pointsAwarded, 0),
      totalReferrals: referralsMade.length,
    };
  }

  /**
   * Check if a referral relationship already exists
   */
  async referralExists(referringPatientId: string, referredPatientId: string): Promise<boolean> {
    const count = await this.count({
      where: {
        referringPatientId,
        referredPatientId,
      },
    });
    return count > 0;
  }
}
