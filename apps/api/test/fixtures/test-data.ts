export const TEST_USERS = {
  admin: {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@test.com',
    userType: 'admin',
    isActive: true,
    isSuperAdmin: true,
    roleName: 'admin',
  },
  doctor: {
    firstName: 'Dr. John',
    lastName: 'Doe',
    email: 'doctor@test.com',
    userType: 'doctor',
    isActive: true,
    roleName: 'doctor',
  },
  optometrist: {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'optometrist@test.com',
    userType: 'optometrist',
    isActive: true,
    roleName: 'optometrist',
  },
  receptionist: {
    firstName: 'Mary',
    lastName: 'Johnson',
    email: 'receptionist@test.com',
    userType: 'receptionist',
    isActive: true,
    roleName: 'receptionist',
  },
  inactive: {
    firstName: 'Inactive',
    lastName: 'User',
    email: 'inactive@test.com',
    userType: 'staff',
    isActive: false,
    roleName: 'user',
  },
};

export const TEST_PATIENTS = {
  patient1: {
    patientId: 'P001',
    firstName: 'Alice',
    lastName: 'Wonder',
    phone: '1234567890',
    email: 'alice@test.com',
    dateOfBirth: new Date('1990-01-15'),
    gender: 'female' as const,
  },
  patient2: {
    patientId: 'P002',
    firstName: 'Bob',
    lastName: 'Builder',
    phone: '0987654321',
    dateOfBirth: new Date('1985-05-20'),
    gender: 'male' as const,
  },
  patient3: {
    patientId: 'P003',
    firstName: 'Charlie',
    lastName: 'Brown',
    phone: '5555555555',
    dateOfBirth: new Date('1995-12-10'),
    gender: 'male' as const,
  },
};

export const TEST_QUEUES = {
  registration: {
    queueNumber: 'R001',
    queueType: 'registration' as const,
    status: 'waiting' as const,
    priority: 'normal' as const,
    positionInQueue: 1,
  },
  optometrist: {
    queueNumber: 'O001',
    queueType: 'optometrist' as const,
    status: 'waiting' as const,
    priority: 'normal' as const,
    positionInQueue: 1,
  },
  doctor: {
    queueNumber: 'D001',
    queueType: 'doctor' as const,
    status: 'called' as const,
    priority: 'high' as const,
    positionInQueue: 1,
  },
  urgent: {
    queueNumber: 'E001',
    queueType: 'emergency' as const,
    status: 'waiting' as const,
    priority: 'emergency' as const,
    positionInQueue: 1,
  },
};

export const VALID_QUEUE_PAYLOAD = {
  patientId: '',
  queueType: 'registration' as const,
  assignedUserId: '',
  priority: 'normal' as const,
  notes: 'Test queue entry',
};

export const INVALID_QUEUE_PAYLOADS = {
  missingPatientId: {
    queueType: 'registration',
    assignedUserId: 'some-id',
  },
  invalidQueueType: {
    patientId: 'some-id',
    queueType: 'invalid',
    assignedUserId: 'some-id',
  },
  invalidPriority: {
    patientId: 'some-id',
    queueType: 'registration',
    assignedUserId: 'some-id',
    priority: 'invalid',
  },
};

export const VALID_USER_PAYLOAD = {
  firstName: 'New',
  lastName: 'User',
  email: 'newuser@test.com',
  userType: 'staff',
  isActive: true,
  roleId: '',
};

export const INVALID_USER_PAYLOADS = {
  missingEmail: {
    firstName: 'New',
    lastName: 'User',
    userType: 'staff',
  },
  invalidEmail: {
    firstName: 'New',
    lastName: 'User',
    email: 'invalid-email',
    userType: 'staff',
  },
  emptyFirstName: {
    firstName: '',
    lastName: 'User',
    email: 'test@test.com',
    userType: 'staff',
  },
};

export const VALID_PATIENT_PAYLOAD = {
  patientId: 'P999',
  firstName: 'New',
  lastName: 'Patient',
  phone: '9999999999',
  dateOfBirth: '1990-01-01',
  gender: 'male' as const,
};

export const INVALID_PATIENT_PAYLOADS = {
  missingPatientId: {
    firstName: 'New',
    lastName: 'Patient',
    phone: '9999999999',
  },
  invalidGender: {
    patientId: 'P999',
    firstName: 'New',
    lastName: 'Patient',
    phone: '9999999999',
    gender: 'invalid',
  },
  invalidPhone: {
    patientId: 'P999',
    firstName: 'New',
    lastName: 'Patient',
    phone: '123',
  },
};
