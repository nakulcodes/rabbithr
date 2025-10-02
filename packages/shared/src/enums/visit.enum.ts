export enum VisitPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum VisitType {
  WALK_IN = 'walk_in',
  SCHEDULED = 'scheduled',
  EMERGENCY = 'emergency',
  FOLLOW_UP = 'follow_up',
  CONSULTATION = 'consultation',
  SURGERY = 'surgery',
  DIAGNOSTIC = 'diagnostic',
}

export enum VisitStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
}
