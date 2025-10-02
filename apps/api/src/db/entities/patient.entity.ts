import { Entity, Column, Index, OneToMany, ManyToOne, JoinColumn, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { Visit } from './visit.entity';
import { MedicalRecord } from './record.entity';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum BloodGroup {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
  UNKNOWN = 'unknown',
}

export enum MaritalStatus {
  SINGLE = 'single',
  MARRIED = 'married',
  DIVORCED = 'divorced',
  WIDOWED = 'widowed',
  OTHER = 'other',
}

@Entity('patients')
export class Patient extends BaseEntity {
  // Basic Information
  @Column({ type: 'varchar', length: 255 })
  firstName!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  middleName?: string;

  @Column({ type: 'varchar', length: 255 })
  lastName!: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  @Index()
  patientId!: string; // Hospital-generated patient ID

  // Contact Information
  @Column({ type: 'varchar', length: 255, nullable: true })
  email?: string;

  @Column({ type: 'varchar', length: 20 })
  @Index()
  phoneNumber!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  alternatePhoneNumber?: string;

  // Personal Information
  @Column({ type: 'date' })
  dateOfBirth!: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  fatherName?: string;

  @Column({ type: 'enum', enum: Gender })
  gender!: Gender;

  @Column({ type: 'enum', enum: BloodGroup, default: BloodGroup.UNKNOWN })
  bloodGroup!: BloodGroup;

  @Column({ type: 'enum', enum: MaritalStatus, default: MaritalStatus.SINGLE })
  maritalStatus!: MaritalStatus;

  @Column({ type: 'varchar', length: 100, nullable: true })
  occupation?: string;

  // Address Information
  @Column({ type: 'text' })
  address!: string;

  @Column({ type: 'varchar', length: 100 })
  city!: string;

  @Column({ type: 'varchar', length: 100 })
  state!: string;

  @Column({ type: 'varchar', length: 20 })
  postalCode!: string;

  @Column({ type: 'varchar', length: 100 })
  country!: string;

  // Emergency Contact
  @Column({ type: 'varchar', length: 255, nullable: true })
  emergencyContactName?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  emergencyContactPhone?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  emergencyContactRelation?: string;

  // System Information
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  // Referral Information
  @Column({ type: 'uuid', nullable: true })
  @Index()
  referredBy?: string; // UUID of referring patient

  @Column({ type: 'integer', default: 0 })
  referralPoints!: number; // Points earned from referrals

  @Column({ type: 'integer', default: 0 })
  totalReferrals!: number; // Count of patients referred

  // Relationships
  @OneToMany(() => Visit, (visit) => visit.patient)
  visits?: Relation<Visit[]>;

  @OneToMany(() => MedicalRecord, (medicalRecord) => medicalRecord.patient)
  medicalRecords?: Relation<MedicalRecord[]>;

  // Self-referencing relationship for referrals
  @ManyToOne(() => Patient, { nullable: true })
  @JoinColumn({ name: 'referredBy' })
  referrer?: Relation<Patient>;

  @OneToMany(() => Patient, (patient) => patient.referrer)
  referredPatients?: Relation<Patient[]>;
}
