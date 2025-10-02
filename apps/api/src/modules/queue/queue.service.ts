import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { QueueRepository, QueueStats } from '../../db/repositories/queue.repository';
import { UserRepository } from '../../db/repositories/user.repository';
import { VisitRepository } from '../../db/repositories/visit.repository';
import { Queue } from '../../db/entities/queue.entity';
import { QueueStatus, QueueType } from '../../db/entities/queue.entity';
import { VisitStatus } from '../../db/entities/visit.entity';
import { CreateQueueDto, UpdateQueueDto } from '@template/shared';

@Injectable()
export class QueueService {
  constructor(
    private readonly queueRepository: QueueRepository,
    private readonly userRepository: UserRepository,
    private readonly visitRepository: VisitRepository,
  ) {}

  private determineQueueTypeFromUserType(userType: string): QueueType {
    const userTypeLower = userType.toLowerCase();

    if (userTypeLower.includes('receptionist') || userTypeLower.includes('registration')) {
      return QueueType.REGISTRATION;
    } else if (userTypeLower.includes('optometrist') || userTypeLower.includes('optometry')) {
      return QueueType.OPTOMETRIST;
    } else if (userTypeLower.includes('doctor') || userTypeLower.includes('physician')) {
      return QueueType.DOCTOR;
    } else if (userTypeLower.includes('billing') || userTypeLower.includes('cashier')) {
      return QueueType.BILLING;
    } else if (userTypeLower.includes('pharmacy') || userTypeLower.includes('pharmacist')) {
      return QueueType.PHARMACY;
    } else if (
      userTypeLower.includes('investigation') ||
      userTypeLower.includes('lab') ||
      userTypeLower.includes('technician')
    ) {
      return QueueType.INVESTIGATION;
    } else if (userTypeLower.includes('emergency') || userTypeLower.includes('nurse')) {
      return QueueType.EMERGENCY;
    } else {
      // Default to registration for unrecognized user types
      return QueueType.REGISTRATION;
    }
  }

  private async generateQueueNumber(queueType: QueueType): Promise<string> {
    const queueNumbers = await this.queueRepository.getQueueNumbersByType(queueType);
    const maxNumber =
      queueNumbers.length > 0 ? Math.max(...queueNumbers.map((n) => parseInt(n.substring(1)))) : 0;
    const prefix = queueType.charAt(0).toUpperCase();
    return `${prefix}${(maxNumber + 1).toString().padStart(3, '0')}`;
  }

  async create(createQueueDto: CreateQueueDto): Promise<Queue> {
    // Generate queue number if not provided
    let queueNumber = createQueueDto.queueNumber;
    if (!queueNumber) {
      queueNumber = await this.generateNextQueueNumber(createQueueDto.queueType);
    } else {
      // Check if provided queue number already exists
      const existingQueue = await this.queueRepository.findByQueueNumber(queueNumber);
      if (existingQueue) {
        throw new BadRequestException('Queue number already exists');
      }
    }

    const queue = new Queue();
    Object.assign(queue, { ...createQueueDto, queueNumber });

    return (await this.queueRepository.create(queue)) as unknown as Queue;
  }

  async findAll(): Promise<Queue[]> {
    return await this.queueRepository.findAll();
  }

  async findById(id: string): Promise<Queue> {
    const queue = await this.queueRepository.findById(id);
    if (!queue) {
      throw new NotFoundException('Queue record not found');
    }
    return queue;
  }

  async findByQueueNumber(queueNumber: string): Promise<Queue> {
    const queue = await this.queueRepository.findByQueueNumber(queueNumber);
    if (!queue) {
      throw new NotFoundException('Queue record with this number not found');
    }
    return queue;
  }

  async findByPatientId(patientId: string): Promise<Queue[]> {
    return await this.queueRepository.findByPatientId(patientId);
  }

  async addFromVisit(
    visitId: string,
    queueType: QueueType,
    assignedUserId?: string,
  ): Promise<Queue> {
    // Generate queue number
    const queueNumber = await this.generateNextQueueNumber(queueType);

    // Get next position
    const _nextPosition = await this.queueRepository.getNextPositionInQueue(queueType);

    const createQueueDto: CreateQueueDto = {
      queueNumber,
      queueType,
      patientId: '', // Will be filled from visit
      visitId,
      assignedUserId: assignedUserId || '',
      notes: 'Added from visit',
    };

    return await this.create(createQueueDto);
  }

  async findActiveQueueByPatient(patientId: string): Promise<Queue | null> {
    return await this.queueRepository.findActiveQueueByPatient(patientId);
  }

  async findByQueueType(queueType: QueueType): Promise<Queue[]> {
    return await this.queueRepository.findByQueueType(queueType);
  }

  async findByAssignedUser(assignedUserId: string): Promise<Queue[]> {
    return await this.queueRepository.findByAssignedUser(assignedUserId);
  }

  async findByStatus(status: QueueStatus): Promise<Queue[]> {
    return await this.queueRepository.findByStatus(status);
  }

  async findWaitingQueues(queueType?: QueueType): Promise<Queue[]> {
    if (queueType) {
      return await this.queueRepository.findWaitingQueuesByType(queueType);
    }
    return await this.queueRepository.findByStatus(QueueStatus.WAITING);
  }

  async findTodaysQueues(queueType?: QueueType): Promise<Queue[]> {
    return await this.queueRepository.findTodaysQueues(queueType);
  }

  async update(id: string, updateQueueDto: UpdateQueueDto): Promise<Queue> {
    const queue = await this.findById(id);

    // Create a copy to avoid mutating the original DTO
    const updateData = { ...updateQueueDto } as Record<string, unknown>;

    // Convert date strings to Date objects
    if (updateData.checkInTime) {
      updateData.checkInTime = new Date(updateData.checkInTime as string);
    }
    if (updateData.startTime) {
      updateData.startTime = new Date(updateData.startTime as string);
    }
    if (updateData.endTime) {
      updateData.endTime = new Date(updateData.endTime as string);
    }
    if (updateData.calledAt) {
      updateData.calledAt = new Date(updateData.calledAt as string);
    }
    if (updateData.suggestedFollowUpDate) {
      updateData.suggestedFollowUpDate = new Date(updateData.suggestedFollowUpDate as string);
    }

    Object.assign(queue, updateData);
    return (await this.queueRepository.create(queue)) as unknown as Queue;
  }

  async remove(id: string): Promise<void> {
    const queue = await this.findById(id);
    queue.status = QueueStatus.CANCELLED;
    await this.queueRepository.update(queue.id, queue);
  }

  // Queue Management Methods
  async callNextPatient(queueType: QueueType, assignedUserId?: string): Promise<Queue | null> {
    const waitingQueues = await this.findWaitingQueues(queueType);

    if (waitingQueues.length === 0) {
      return null;
    }

    // Sort by priority and position in queue
    waitingQueues.sort((a, b) => {
      const priorityOrder = ['emergency', 'urgent', 'high', 'normal', 'low'];
      const aPriorityIndex = priorityOrder.indexOf(a.priority);
      const bPriorityIndex = priorityOrder.indexOf(b.priority);

      if (aPriorityIndex !== bPriorityIndex) {
        return aPriorityIndex - bPriorityIndex;
      }

      return a.positionInQueue - b.positionInQueue;
    });

    const nextPatient = waitingQueues[0];

    const updateDto: UpdateQueueDto = {
      status: QueueStatus.CALLED,
      calledAt: new Date().toISOString(),
    };

    if (assignedUserId) {
      updateDto.assignedUserId = assignedUserId;
    }

    if (nextPatient) {
      return await this.update(nextPatient.id, updateDto);
    }
    return null;
  }

  // Call a specific patient from waiting list
  async callPatient(queueId: string): Promise<Queue> {
    const queue = await this.findById(queueId);

    if (!queue) {
      throw new NotFoundException('Queue entry not found');
    }

    if (queue.status !== QueueStatus.WAITING) {
      throw new ConflictException('Patient is not in waiting status');
    }

    return await this.update(queueId, {
      status: QueueStatus.CALLED,
      calledAt: new Date().toISOString(),
    });
  }

  async checkInPatient(queueId: string): Promise<Queue> {
    const queue = await this.findById(queueId);

    if (!queue) {
      throw new NotFoundException('Queue entry not found');
    }

    if (queue.status !== QueueStatus.CALLED) {
      throw new ConflictException('Patient must be called first before check-in');
    }

    return await this.update(queueId, {
      status: QueueStatus.IN_PROGRESS,
      checkInTime: new Date().toISOString(),
      startTime: new Date().toISOString(),
    });
  }

  // Checkout patient with complete or transfer option
  async checkOutPatient(
    queueId: string,
    action: 'complete' | 'transfer',
    transferToUserId?: string,
    notes?: string,
  ): Promise<Queue | { completed: Queue; newQueue: Queue }> {
    const queue = await this.findById(queueId);

    if (!queue) {
      throw new NotFoundException('Queue entry not found');
    }

    if (queue.status !== QueueStatus.IN_PROGRESS) {
      throw new ConflictException('Patient must be checked in before checkout');
    }

    if (action === 'complete') {
      // Update visit status to completed if this queue has a visit
      if (queue.visitId) {
        const visit = await this.visitRepository.findById(queue.visitId);
        if (visit) {
          const actualEndTime = new Date();
          let actualDuration: number | undefined;

          // Calculate duration if actualStartTime exists
          if (visit.actualStartTime) {
            const durationMs = actualEndTime.getTime() - new Date(visit.actualStartTime).getTime();
            actualDuration = Math.round(durationMs / 60000); // Convert to minutes
          }

          await this.visitRepository.update(queue.visitId, {
            status: VisitStatus.COMPLETED,
            actualEndTime: actualEndTime,
            ...(actualDuration && { actualDuration }),
          });
        }
      }

      // Mark queue as completed
      return await this.update(queueId, {
        status: QueueStatus.COMPLETED,
        notes: notes || 'Service completed',
      });
    } else if (action === 'transfer' && transferToUserId) {
      // Use the existing transferToUser method which completes current and creates new
      const assignedUser = await this.userRepository.findById(transferToUserId);
      if (!assignedUser) {
        throw new NotFoundException('Transfer user not found');
      }

      const queueType = this.determineQueueTypeFromUserType(assignedUser.userType);
      const newQueue = await this.transferToUser(queueId, transferToUserId, queueType, notes);

      // Get the completed queue
      const completedQueue = await this.findById(queueId);

      return {
        completed: completedQueue,
        newQueue: newQueue,
      };
    } else {
      throw new BadRequestException('Invalid checkout action or missing transfer user');
    }
  }

  async transferToUser(
    queueId: string,
    newUserId: string,
    queueType: QueueType,
    notes?: string,
  ): Promise<Queue> {
    // Mark current queue as completed
    await this.update(queueId, {
      status: QueueStatus.COMPLETED,
      ...(notes && { notes: `Transferred to next user. ${notes || ''}` }),
    });

    // Get the current queue details
    const currentQueue = await this.findById(queueId);

    // Create new queue entry for the next user
    const newQueueNumber = await this.generateQueueNumber(queueType);
    const nextPosition = await this.queueRepository.getNextPositionInQueue(queueType);

    const newQueue = new Queue();
    Object.assign(newQueue, {
      queueNumber: newQueueNumber,
      queueType,
      patientId: currentQueue.patientId,
      visitId: currentQueue.visitId,
      assignedUserId: newUserId,
      status: QueueStatus.WAITING,
      priority: currentQueue.priority,
      positionInQueue: nextPosition,
      notes: notes || `Transferred from ${currentQueue.queueType}`,
    });

    return (await this.queueRepository.create(newQueue)) as unknown as Queue;
  }

  async completeService(queueId: string, notes?: string): Promise<Queue> {
    return await this.update(queueId, {
      status: QueueStatus.COMPLETED,
      ...(notes && { notes }),
    });
  }

  async cancelQueue(queueId: string, reason?: string): Promise<Queue> {
    return await this.update(queueId, {
      status: QueueStatus.CANCELLED,
      notes: reason ? `Cancelled: ${reason}` : 'Queue cancelled',
    });
  }

  async getQueueStats(queueType?: QueueType): Promise<QueueStats> {
    const stats = await this.queueRepository.getQueueStats(queueType);
    return stats;
  }

  async updateQueuePosition(queueId: string, newPosition: number): Promise<Queue> {
    return await this.update(queueId, {
      positionInQueue: newPosition,
    });
  }

  async generateNextQueueNumber(queueType: QueueType): Promise<string> {
    const queueNumbers = await this.queueRepository.getQueueNumbersByType(queueType);
    const maxNumber =
      queueNumbers.length > 0 ? Math.max(...queueNumbers.map((n) => parseInt(n.substring(1)))) : 0;
    const prefix = queueType.charAt(0).toUpperCase();
    return `${prefix}${(maxNumber + 1).toString().padStart(3, '0')}`;
  }

  // User-Centric Queue Methods (Always return only user's own queues for self-view)
  async getMyQueue(userId: string, _isSuperAdmin: boolean = false): Promise<Queue[]> {
    // Always return only the user's assigned queues, regardless of admin status
    // For admin view of all queues, use a different method
    return await this.queueRepository.findByAssignedUser(userId);
  }

  async getMyActiveQueue(userId: string, _isSuperAdmin: boolean = false): Promise<Queue[]> {
    // Always return only the user's active queues, regardless of admin status
    // For admin view of all active queues, use a different method
    return await this.queueRepository.findActiveQueuesByUser(userId);
  }

  async getMyQueueStats(userId: string, _isSuperAdmin: boolean = false): Promise<QueueStats> {
    // Always return stats for the user's own queues, regardless of admin status
    const queues = await this.getMyQueue(userId, false);
    return {
      total: queues.length,
      waiting: queues.filter((q) => q.status === QueueStatus.WAITING).length,
      called: queues.filter((q) => q.status === QueueStatus.CALLED).length,
      inProgress: queues.filter((q) => q.status === QueueStatus.IN_PROGRESS).length,
      completed: queues.filter((q) => q.status === QueueStatus.COMPLETED).length,
      cancelled: queues.filter((q) => q.status === QueueStatus.CANCELLED).length,
    };
  }

  // Admin-specific methods for future admin view implementation
  async getAllQueuesForAdmin(): Promise<Queue[]> {
    return await this.queueRepository.findAll();
  }

  async getAllActiveQueuesForAdmin(): Promise<Queue[]> {
    const waitingQueues = await this.queueRepository.findByStatus(QueueStatus.WAITING);
    const calledQueues = await this.queueRepository.findByStatus(QueueStatus.CALLED);
    const inProgressQueues = await this.queueRepository.findByStatus(QueueStatus.IN_PROGRESS);
    return [...waitingQueues, ...calledQueues, ...inProgressQueues];
  }

  async getQueuesByUserForAdmin(userId: string): Promise<Queue[]> {
    return await this.queueRepository.findByAssignedUser(userId);
  }

  // Patient Journey Methods
  async getPatientJourney(patientId: string): Promise<Queue[]> {
    return await this.queueRepository.getPatientQueueHistory(patientId);
  }

  async getPatientCurrentStatus(patientId: string): Promise<{
    currentQueue?: Queue;
    journeyStage: number;
    totalStages: number;
    nextQueue?: QueueType;
    isComplete: boolean;
  }> {
    const activeQueue = await this.queueRepository.findActiveQueueByPatient(patientId);
    const journey = await this.getPatientJourney(patientId);

    // Define typical journey stages
    const typicalJourney: QueueType[] = [
      QueueType.REGISTRATION,
      QueueType.OPTOMETRIST,
      QueueType.DOCTOR,
      QueueType.BILLING,
      QueueType.PHARMACY,
    ];

    const completedStages = journey.filter((q) => q.status === QueueStatus.COMPLETED);
    const currentStage = activeQueue ? typicalJourney.indexOf(activeQueue.queueType) : -1;
    const nextStageIndex = currentStage >= 0 ? currentStage + 1 : completedStages.length;

    return {
      ...(activeQueue && { currentQueue: activeQueue }),
      journeyStage: currentStage >= 0 ? currentStage + 1 : completedStages.length,
      totalStages: typicalJourney.length,
      ...(nextStageIndex < typicalJourney.length && { nextQueue: typicalJourney[nextStageIndex] }),
      isComplete: !activeQueue && completedStages.length > 0,
    };
  }

  async getQueuesByUserType(userType: string, isSuperAdmin: boolean = false): Promise<Queue[]> {
    if (isSuperAdmin) {
      return await this.queueRepository.findAll();
    }

    // Map user types to relevant queue types
    const userTypeToQueueTypes: Record<string, QueueType[]> = {
      receptionist: [QueueType.REGISTRATION],
      optometrist: [QueueType.OPTOMETRIST],
      doctor: [QueueType.DOCTOR],
      counsellor: [QueueType.DOCTOR], // Counsellors might also handle doctor queues
      pharmacy: [QueueType.PHARMACY],
      admin: [
        QueueType.REGISTRATION,
        QueueType.OPTOMETRIST,
        QueueType.DOCTOR,
        QueueType.BILLING,
        QueueType.PHARMACY,
      ],
    };

    const queueTypes = userTypeToQueueTypes[userType] || [];
    if (queueTypes.length === 0) return [];

    const allQueues = await Promise.all(queueTypes.map((type) => this.findByQueueType(type)));

    return allQueues.flat();
  }
}
