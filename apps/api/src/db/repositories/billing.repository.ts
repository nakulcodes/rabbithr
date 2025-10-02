import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bill, BillStatus } from '../entities/billing.entity';
import { BaseRepository } from './base.repository';

export interface BillFilters {
  skip: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  status?: BillStatus;
  patientId?: string;
  visitId?: string;
  createdByUserId?: string;
  billDateFrom?: Date;
  billDateTo?: Date;
  amountFrom?: number;
  amountTo?: number;
}

@Injectable()
export class BillRepository extends BaseRepository<Bill> {
  constructor(
    @InjectRepository(Bill)
    private readonly billRepository: Repository<Bill>,
  ) {
    super(billRepository);
  }

  async findByBillNumber(billNumber: string): Promise<Bill | null> {
    return this.billRepository.findOne({
      where: { billNumber },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
    });
  }

  async findActiveBills(): Promise<Bill[]> {
    return this.billRepository.find({
      where: { isActive: true },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
      order: { billDate: 'DESC' },
    });
  }

  async findAndCountActiveBills(skip: number, take: number): Promise<[Bill[], number]> {
    return this.billRepository.findAndCount({
      where: { isActive: true },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
      skip,
      take,
      order: { billDate: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<Bill | null> {
    return this.billRepository.findOne({
      where: { id },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
    });
  }

  async findByPatient(patientId: string): Promise<Bill[]> {
    return this.billRepository.find({
      where: { patientId, isActive: true },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
      order: { billDate: 'DESC' },
    });
  }

  async findByVisit(visitId: string): Promise<Bill[]> {
    return this.billRepository.find({
      where: { visitId, isActive: true },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
      order: { billDate: 'DESC' },
    });
  }

  async findByStatus(status: BillStatus): Promise<Bill[]> {
    return this.billRepository.find({
      where: { status, isActive: true },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
      order: { billDate: 'DESC' },
    });
  }

  async findPendingBills(): Promise<Bill[]> {
    return this.billRepository
      .createQueryBuilder('bill')
      .leftJoinAndSelect('bill.patient', 'patient')
      .leftJoinAndSelect('bill.visit', 'visit')
      .leftJoinAndSelect('bill.createdByUser', 'createdByUser')
      .where('bill.status = :status', { status: BillStatus.GENERATED })
      .andWhere('bill.isActive = :isActive', { isActive: true })
      .andWhere('bill.pendingAmount > :amount', { amount: 0 })
      .orderBy('bill.billDate', 'ASC')
      .getMany();
  }

  async findPaidBills(): Promise<Bill[]> {
    return this.billRepository.find({
      where: { status: BillStatus.PAID, isActive: true },
      relations: {
        patient: true,
        visit: true,
        createdByUser: true,
      },
      order: { billDate: 'DESC' },
    });
  }

  async findBillsWithFilters(filters: BillFilters): Promise<[Bill[], number]> {
    const {
      skip,
      limit,
      search,
      isActive,
      status,
      patientId,
      visitId,
      createdByUserId,
      billDateFrom,
      billDateTo,
      amountFrom,
      amountTo,
    } = filters;

    const queryBuilder = this.billRepository
      .createQueryBuilder('bill')
      .leftJoinAndSelect('bill.patient', 'patient')
      .leftJoinAndSelect('bill.visit', 'visit')
      .leftJoinAndSelect('bill.createdByUser', 'createdByUser');

    if (search) {
      queryBuilder.andWhere(
        '(bill.billNumber ILIKE :search OR patient.firstName ILIKE :search OR patient.lastName ILIKE :search OR patient.patientId ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('bill.isActive = :isActive', { isActive });
    }

    if (status) {
      queryBuilder.andWhere('bill.status = :status', { status });
    }

    if (patientId) {
      queryBuilder.andWhere('bill.patientId = :patientId', { patientId });
    }

    if (visitId) {
      queryBuilder.andWhere('bill.visitId = :visitId', { visitId });
    }

    if (createdByUserId) {
      queryBuilder.andWhere('bill.createdByUserId = :createdByUserId', { createdByUserId });
    }

    if (billDateFrom) {
      queryBuilder.andWhere('bill.billDate >= :billDateFrom', { billDateFrom });
    }

    if (billDateTo) {
      queryBuilder.andWhere('bill.billDate <= :billDateTo', { billDateTo });
    }

    if (amountFrom !== undefined) {
      queryBuilder.andWhere('bill.totalAmount >= :amountFrom', { amountFrom });
    }

    if (amountTo !== undefined) {
      queryBuilder.andWhere('bill.totalAmount <= :amountTo', { amountTo });
    }

    queryBuilder.orderBy('bill.billDate', 'DESC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async updateBillStatus(id: string, status: BillStatus): Promise<void> {
    await this.billRepository.update(id, { status });
  }

  async updatePayment(id: string, paidAmount: number): Promise<void> {
    const bill = await this.findById(id);
    if (!bill) return;

    const newPaidAmount = bill.paidAmount + paidAmount;
    const newPendingAmount = Math.max(0, bill.totalAmount - newPaidAmount);
    const newStatus = newPendingAmount === 0 ? BillStatus.PAID : BillStatus.GENERATED;

    await this.billRepository.update(id, {
      paidAmount: newPaidAmount,
      pendingAmount: newPendingAmount,
      status: newStatus,
    });
  }

  async deactivateBill(id: string): Promise<void> {
    await this.billRepository.update(id, {
      isActive: false,
    });
  }

  async generateBillNumber(): Promise<string> {
    const count = await this.billRepository.count();
    const paddedCount = (count + 1).toString().padStart(6, '0');
    return `BILL${paddedCount}`;
  }

  async getTotalRevenue(startDate?: Date, endDate?: Date): Promise<number> {
    const queryBuilder = this.billRepository
      .createQueryBuilder('bill')
      .select('SUM(bill.paidAmount)', 'total')
      .where('bill.status = :status', { status: BillStatus.PAID })
      .andWhere('bill.isActive = :isActive', { isActive: true });

    if (startDate) {
      queryBuilder.andWhere('bill.billDate >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('bill.billDate <= :endDate', { endDate });
    }

    const result = await queryBuilder.getRawOne();
    return parseInt(result?.total || '0', 10);
  }
}
