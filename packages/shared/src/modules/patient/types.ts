import { Gender, BloodGroup, MaritalStatus } from '../../enums/patient.enum';

export interface Patient {
  id: string;
  patientId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email?: string;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup: BloodGroup;
  maritalStatus: MaritalStatus;
  occupation?: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  isActive: boolean;
  notes?: string;
  referredBy?: string;
  referralPoints: number;
  totalReferrals: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientRequest {
  firstName: string;
  middleName?: string;
  lastName: string;
  email?: string;
  phoneNumber: string;
  alternatePhoneNumber?: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: BloodGroup;
  maritalStatus?: MaritalStatus;
  occupation?: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  notes?: string;
  referredBy?: string;
}

export interface UpdatePatientRequest extends Partial<CreatePatientRequest> {
  isActive?: boolean;
}

export interface PatientSearchQuery {
  q: string;
  limit?: number;
  offset?: number;
  excludeId?: string;
}

export interface PatientSearchResult {
  id: string;
  patientId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  referralPoints: number;
  totalReferrals: number;
  isActive: boolean;
}

export interface PatientSearchResponse {
  statusCode: number;
  message: string;
  data: {
    items: PatientSearchResult[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
      hasMore: boolean;
    };
  };
  timestamp: string;
  path: string;
}

export interface ReferralTracking {
  id: string;
  referringPatientId: string;
  referredPatientId: string;
  pointsAwarded: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReferralStats {
  statusCode: number;
  message: string;
  data: {
    patientId: string;
    totalReferrals: number;
    referralPoints: number;
    pointsPerReferral: number;
    referralHistory: ReferralTracking[];
    referredBy: ReferralTracking | null;
  };
  timestamp: string;
  path: string;
}

export const REFERRAL_CONSTANTS = {
  POINTS_PER_REFERRAL: 100,
  SEARCH_LIMIT: 10,
  MIN_SEARCH_LENGTH: 2,
  MAX_SEARCH_LENGTH: 100,
} as const;

export interface PatientResponse {
  statusCode: number;
  message: string;
  data: Patient;
  timestamp: string;
  path: string;
}

export interface PatientsListResponse {
  statusCode: number;
  message: string;
  data: {
    items: Patient[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
  timestamp: string;
  path: string;
}

export interface PatientFormData extends Omit<CreatePatientRequest, 'dateOfBirth'> {
  dateOfBirth: Date | string;
}

export interface PatientSearchFormData {
  searchTerm: string;
  selectedPatient?: PatientSearchResult;
}

export interface PatientSearchState {
  isLoading: boolean;
  results: PatientSearchResult[];
  query: string;
  hasMore: boolean;
  error: string | null;
}

export interface ReferralFormState {
  isOpen: boolean;
  isLoading: boolean;
  searchState: PatientSearchState;
  selectedReferrer?: PatientSearchResult;
  error: string | null;
}
