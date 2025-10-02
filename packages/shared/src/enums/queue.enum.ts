export enum QueueType {
  REGISTRATION = 'registration',
  OPTOMETRIST = 'optometrist',
  DOCTOR = 'doctor',
  BILLING = 'billing',
  PHARMACY = 'pharmacy',
  INVESTIGATION = 'investigation',
  EMERGENCY = 'emergency',
}

export enum QueueStatus {
  WAITING = 'waiting',
  CALLED = 'called',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum Priority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
  EMERGENCY = 'emergency',
}
