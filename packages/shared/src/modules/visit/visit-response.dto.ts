import { VisitStatus, VisitPriority } from '../../enums/visit.enum';

export class VisitResponseDto {
  id!: string;
  visitNumber!: string;
  patientId!: string;
  patient!: {
    id: string;
    patientId: string;
    firstName: string;
    lastName: string;
    phone: string;
    email?: string | undefined;
  };
  serviceId!: string;
  service!: {
    id: string;
    code: string;
    name: string;
    price: number;
    duration?: number | undefined;
    category: string;
  };
  scheduledAt!: Date;
  status!: VisitStatus;
  notes?: string | undefined;
  reason?: string | undefined;
  chiefComplaint!: string;
  priority!: VisitPriority;
  visitType!: string;
  createdAt!: Date;
  updatedAt!: Date;

  static fromEntity(visit: Record<string, unknown>): VisitResponseDto {
    const dto = new VisitResponseDto();

    dto.id = visit.id as string;
    dto.visitNumber = visit.visitNumber as string;
    dto.patientId = visit.patientId as string;
    dto.serviceId =
      ((visit.visitServices as Record<string, unknown>[])?.[0]?.serviceId as string) || '';
    dto.scheduledAt = visit.scheduledAt as Date;
    dto.status = mapEntityStatusToDto(visit.status as string);
    dto.notes = visit.notes as string;
    dto.reason = visit.reasonForVisit as string;
    dto.chiefComplaint = visit.chiefComplaint as string;
    dto.priority = mapEntityPriorityToDto(visit.priority as string);
    dto.visitType = visit.visitType as string;
    dto.createdAt = visit.createdAt as Date;
    dto.updatedAt = visit.updatedAt as Date;

    // Map patient data if available
    if (visit.patient) {
      const patient = visit.patient as Record<string, unknown>;
      dto.patient = {
        id: patient.id as string,
        patientId: patient.patientId as string,
        firstName: patient.firstName as string,
        lastName: patient.lastName as string,
        phone: patient.phoneNumber as string,
        email: patient.email as string,
      };
    }

    // Map service data if available
    const visitServices = visit.visitServices as Record<string, unknown>[] | undefined;
    if (visitServices?.[0]?.service) {
      const service = visitServices[0].service as Record<string, unknown>;
      dto.service = {
        id: service.id as string,
        code: service.serviceCode as string,
        name: service.serviceName as string,
        price: service.price as number,
        duration: service.duration as number,
        category: service.category as string,
      };
    }

    return dto;
  }
}

function mapEntityStatusToDto(entityStatus: string): VisitStatus {
  const statusMapping: Record<string, VisitStatus> = {
    scheduled: VisitStatus.SCHEDULED,
    confirmed: VisitStatus.CONFIRMED,
    checked_in: VisitStatus.IN_PROGRESS,
    in_progress: VisitStatus.IN_PROGRESS,
    completed: VisitStatus.COMPLETED,
    cancelled: VisitStatus.CANCELLED,
    no_show: VisitStatus.NO_SHOW,
    rescheduled: VisitStatus.SCHEDULED,
  };

  return statusMapping[entityStatus] || VisitStatus.SCHEDULED;
}

function mapEntityPriorityToDto(entityPriority: string): VisitPriority {
  const priorityMapping: Record<string, VisitPriority> = {
    low: VisitPriority.LOW,
    normal: VisitPriority.MEDIUM,
    high: VisitPriority.HIGH,
    urgent: VisitPriority.URGENT,
    emergency: VisitPriority.URGENT,
  };

  return priorityMapping[entityPriority] || VisitPriority.MEDIUM;
}
