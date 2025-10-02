import { Entity, Column, ManyToOne, JoinColumn, Unique, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { Patient } from './patient.entity';

@Entity('referral_tracking')
@Unique(['referringPatientId', 'referredPatientId'])
export class ReferralTracking extends BaseEntity {
  @Column({ type: 'uuid' })
  referringPatientId!: string; // UUID of patient who made the referral

  @Column({ type: 'uuid' })
  referredPatientId!: string; // UUID of patient who was referred

  @Column({ type: 'integer' })
  pointsAwarded!: number; // Points awarded for this referral

  @Column({ type: 'varchar', length: 500, nullable: true })
  notes?: string; // Optional notes about the referral

  // Relationships
  @ManyToOne(() => Patient, { eager: true })
  @JoinColumn({ name: 'referringPatientId' })
  referringPatient!: Relation<Patient>;

  @ManyToOne(() => Patient, { eager: true })
  @JoinColumn({ name: 'referredPatientId' })
  referredPatient!: Relation<Patient>;
}
