import { ApiProperty } from '@nestjs/swagger';
import { Gender, BloodGroup, MaritalStatus } from '../../enums/patient.enum';

export class PatientResponseDto {
  @ApiProperty({
    example: 'c4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i7j',
    description: 'Patient unique identifier',
  })
  id!: string;

  @ApiProperty({
    example: 'P-2024-0001',
    description: 'Patient ID number',
  })
  patientId!: string;

  @ApiProperty({
    example: 'John',
    description: 'Patient first name',
  })
  firstName!: string;

  @ApiProperty({
    example: 'Michael',
    description: 'Patient middle name',
    nullable: true,
  })
  middleName?: string;

  @ApiProperty({
    example: 'Doe',
    description: 'Patient last name',
  })
  lastName!: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    description: 'Patient email address',
    nullable: true,
  })
  email?: string;

  @ApiProperty({
    example: '+1234567890',
    description: 'Patient primary phone number',
  })
  phoneNumber!: string;

  @ApiProperty({
    example: '+1234567891',
    description: 'Patient alternate phone number',
    nullable: true,
  })
  alternatePhoneNumber?: string;

  @ApiProperty({
    example: '1990-05-15T00:00:00.000Z',
    description: 'Patient date of birth',
  })
  dateOfBirth!: Date;

  @ApiProperty({
    enum: Gender,
    example: Gender.MALE,
    description: 'Patient gender',
  })
  gender!: Gender;

  @ApiProperty({
    enum: BloodGroup,
    example: BloodGroup.O_POSITIVE,
    description: 'Patient blood group',
  })
  bloodGroup!: BloodGroup;

  @ApiProperty({
    enum: MaritalStatus,
    example: MaritalStatus.SINGLE,
    description: 'Patient marital status',
  })
  maritalStatus!: MaritalStatus;

  @ApiProperty({
    example: 'Software Engineer',
    description: 'Patient occupation',
    nullable: true,
  })
  occupation?: string;

  @ApiProperty({
    example: '123 Main Street, Apt 4B',
    description: 'Patient address',
  })
  address!: string;

  @ApiProperty({
    example: 'New York',
    description: 'Patient city',
  })
  city!: string;

  @ApiProperty({
    example: 'NY',
    description: 'Patient state',
  })
  state!: string;

  @ApiProperty({
    example: '10001',
    description: 'Patient postal code',
  })
  postalCode!: string;

  @ApiProperty({
    example: 'USA',
    description: 'Patient country',
  })
  country!: string;

  @ApiProperty({
    example: 'Jane Doe',
    description: 'Emergency contact name',
    nullable: true,
  })
  emergencyContactName?: string;

  @ApiProperty({
    example: '+1234567892',
    description: 'Emergency contact phone number',
    nullable: true,
  })
  emergencyContactPhone?: string;

  @ApiProperty({
    example: 'Spouse',
    description: 'Emergency contact relation',
    nullable: true,
  })
  emergencyContactRelation?: string;

  @ApiProperty({
    example: true,
    description: 'Whether patient is active',
  })
  isActive!: boolean;

  @ApiProperty({
    example: 'Patient has diabetes and requires regular monitoring',
    description: 'Additional notes about the patient',
    nullable: true,
  })
  notes?: string;

  @ApiProperty({
    example: 'd4a3d8f4-7b2e-4f9a-8c1d-2e3f4g5h6i8k',
    description: 'ID of the patient who referred this patient',
    nullable: true,
  })
  referredBy?: string;

  @ApiProperty({
    example: 100,
    description: 'Total referral points earned by this patient',
  })
  referralPoints!: number;

  @ApiProperty({
    example: 2,
    description: 'Total number of patients referred by this patient',
  })
  totalReferrals!: number;

  @ApiProperty({
    example: '2024-01-01T00:00:00.000Z',
    description: 'Patient record creation timestamp',
  })
  createdAt!: Date;

  @ApiProperty({
    example: '2024-01-15T10:30:00.000Z',
    description: 'Patient record last update timestamp',
  })
  updatedAt!: Date;

  static fromEntity(patient: Record<string, unknown>): PatientResponseDto {
    const dto = new PatientResponseDto();
    Object.assign(dto, patient);
    return dto;
  }
}
