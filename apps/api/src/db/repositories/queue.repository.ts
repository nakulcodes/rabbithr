import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, FindOperator, In } from 'typeorm';
import { BaseRepository } from './base.repository';
import { Queue } from '../entities/queue.entity';
import { QueueStatus, QueueType } from '../entities/queue.entity';

export interface QueueStats {
  total: number;
  waiting: number;
  called: number;
  inProgress: number;
  completed: number;
  cancelled: number;
}

interface QueueWhereCondition {
  queueType?: QueueType;
  status?: QueueStatus;
  patientId?: string;
  assignedUserId?: string;
  createdAt?: FindOperator<Date>;
}

@Injectable()
export class QueueRepository extends BaseRepository<Queue> {
  constructor(
    @InjectRepository(Queue)
    protected repository: Repository<Queue>,
  ) {
    super(repository);
  }

  async findByQueueNumber(queueNumber: string): Promise<Queue | null> {
    return this.repository.findOne({
      where: { queueNumber },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
    });
  }

  async findByPatientId(patientId: string): Promise<Queue[]> {
    return this.repository.find({
      where: { patientId },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveQueueByPatient(patientId: string): Promise<Queue | null> {
    return this.repository.findOne({
      where: {
        patientId,
        status: QueueStatus.WAITING,
      },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
    });
  }

  async findByQueueType(queueType: QueueType): Promise<Queue[]> {
    return this.repository.find({
      where: { queueType },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { positionInQueue: 'ASC' },
    });
  }

  async findByAssignedUser(assignedUserId: string): Promise<Queue[]> {
    return this.repository.find({
      where: { assignedUserId },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { createdAt: 'ASC' },
    });
  }

  async findByStatus(status: QueueStatus): Promise<Queue[]> {
    return this.repository.find({
      where: { status },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { positionInQueue: 'ASC' },
    });
  }

  async findWaitingQueuesByType(queueType: QueueType): Promise<Queue[]> {
    return this.repository.find({
      where: {
        queueType,
        status: QueueStatus.WAITING,
      },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { positionInQueue: 'ASC' },
    });
  }

  async findTodaysQueues(queueType?: QueueType): Promise<Queue[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const whereCondition: QueueWhereCondition = {
      createdAt: Between(today, tomorrow),
    };

    if (queueType) {
      whereCondition.queueType = queueType;
    }

    return this.repository.find({
      where: whereCondition,
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { positionInQueue: 'ASC' },
    });
  }

  async getQueueNumbersByType(queueType: QueueType): Promise<string[]> {
    const queues = await this.repository.find({
      where: { queueType },
      select: ['queueNumber'],
    });
    return queues.map((q) => q.queueNumber);
  }

  async getQueueStats(queueType?: QueueType): Promise<QueueStats> {
    const whereCondition: QueueWhereCondition = {};

    if (queueType) {
      whereCondition.queueType = queueType;
    }

    const total = await this.repository.count({ where: whereCondition });

    const waiting = await this.repository.count({
      where: { ...whereCondition, status: QueueStatus.WAITING },
    });

    const called = await this.repository.count({
      where: { ...whereCondition, status: QueueStatus.CALLED },
    });

    const inProgress = await this.repository.count({
      where: { ...whereCondition, status: QueueStatus.IN_PROGRESS },
    });

    const completed = await this.repository.count({
      where: { ...whereCondition, status: QueueStatus.COMPLETED },
    });

    const cancelled = await this.repository.count({
      where: { ...whereCondition, status: QueueStatus.CANCELLED },
    });

    return {
      total,
      waiting,
      called,
      inProgress,
      completed,
      cancelled,
    };
  }

  async getNextPositionInQueue(queueType: QueueType): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('queue')
      .select('MAX(queue.positionInQueue)', 'maxPosition')
      .where('queue.queueType = :queueType', { queueType })
      .getRawOne();

    return (result?.maxPosition || 0) + 1;
  }

  async findAll(): Promise<Queue[]> {
    return this.repository.find({
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  // User-Centric Methods
  async findActiveQueuesByUser(assignedUserId: string): Promise<Queue[]> {
    return this.repository.find({
      where: {
        assignedUserId,
        status: In([QueueStatus.WAITING, QueueStatus.CALLED, QueueStatus.IN_PROGRESS]),
      },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { positionInQueue: 'ASC' },
    });
  }

  // Patient Journey Methods
  async getPatientQueueHistory(patientId: string): Promise<Queue[]> {
    return this.repository.find({
      where: { patientId },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
      order: { createdAt: 'ASC' },
    });
  }

  // Visit-related Methods
  async findByVisitId(visitId: string): Promise<Queue[]> {
    return this.repository.find({
      where: { visitId },
      relations: {
        patient: true,
        assignedUser: true,
        visit: true,
      },
    });
  }

  async softDeleteByVisitId(visitId: string): Promise<void> {
    await this.repository.softDelete({ visitId });
  }
}
