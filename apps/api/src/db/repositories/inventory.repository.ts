import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory, ItemType, ItemStatus } from '../entities/inventory.entity';
import { BaseRepository } from './base.repository';

export interface InventoryFilters {
  skip: number;
  limit: number;
  search?: string;
  isActive?: boolean;
  itemType?: ItemType;
  status?: ItemStatus;
  createdByUserId?: string;
  lowStock?: boolean;
  expired?: boolean;
  expiryDateFrom?: Date;
  expiryDateTo?: Date;
}

@Injectable()
export class InventoryRepository extends BaseRepository<Inventory> {
  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
  ) {
    super(inventoryRepository);
  }

  async findByItemCode(itemCode: string): Promise<Inventory | null> {
    return this.inventoryRepository.findOne({
      where: { itemCode },
      relations: { createdByUser: true },
    });
  }

  async findByItemName(itemName: string): Promise<Inventory | null> {
    return this.inventoryRepository.findOne({
      where: { itemName },
      relations: { createdByUser: true },
    });
  }

  async findActiveItems(): Promise<Inventory[]> {
    return this.inventoryRepository.find({
      where: { isActive: true },
      relations: { createdByUser: true },
      order: { itemName: 'ASC' },
    });
  }

  async findAndCountActiveItems(skip: number, take: number): Promise<[Inventory[], number]> {
    return this.inventoryRepository.findAndCount({
      where: { isActive: true },
      relations: { createdByUser: true },
      skip,
      take,
      order: { itemName: 'ASC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<Inventory | null> {
    return this.inventoryRepository.findOne({
      where: { id },
      relations: { createdByUser: true },
    });
  }

  async findByType(itemType: ItemType): Promise<Inventory[]> {
    return this.inventoryRepository.find({
      where: { itemType, isActive: true },
      relations: { createdByUser: true },
      order: { itemName: 'ASC' },
    });
  }

  async findByStatus(status: ItemStatus): Promise<Inventory[]> {
    return this.inventoryRepository.find({
      where: { status, isActive: true },
      relations: { createdByUser: true },
      order: { itemName: 'ASC' },
    });
  }

  async findLowStockItems(): Promise<Inventory[]> {
    return this.inventoryRepository.find({
      where: {
        isActive: true,
        status: ItemStatus.ACTIVE,
      },
      relations: { createdByUser: true },
      order: { currentStock: 'ASC' },
    });
  }

  async findExpiredItems(): Promise<Inventory[]> {
    const today = new Date();
    return this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.createdByUser', 'createdByUser')
      .where('inventory.expiryDate < :today', { today })
      .andWhere('inventory.isActive = :isActive', { isActive: true })
      .orderBy('inventory.expiryDate', 'ASC')
      .getMany();
  }

  async findExpiringSoon(days: number = 30): Promise<Inventory[]> {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    return this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.createdByUser', 'createdByUser')
      .where('inventory.expiryDate >= :today', { today })
      .andWhere('inventory.expiryDate <= :futureDate', { futureDate })
      .andWhere('inventory.isActive = :isActive', { isActive: true })
      .orderBy('inventory.expiryDate', 'ASC')
      .getMany();
  }

  async findInventoryWithFilters(filters: InventoryFilters): Promise<[Inventory[], number]> {
    const {
      skip,
      limit,
      search,
      isActive,
      itemType,
      status,
      createdByUserId,
      lowStock,
      expired,
      expiryDateFrom,
      expiryDateTo,
    } = filters;

    const queryBuilder = this.inventoryRepository
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.createdByUser', 'createdByUser');

    if (search) {
      queryBuilder.andWhere(
        '(inventory.itemCode ILIKE :search OR inventory.itemName ILIKE :search OR inventory.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('inventory.isActive = :isActive', { isActive });
    }

    if (itemType) {
      queryBuilder.andWhere('inventory.itemType = :itemType', { itemType });
    }

    if (status) {
      queryBuilder.andWhere('inventory.status = :status', { status });
    }

    if (createdByUserId) {
      queryBuilder.andWhere('inventory.createdByUserId = :createdByUserId', { createdByUserId });
    }

    if (lowStock) {
      queryBuilder.andWhere('inventory.currentStock <= inventory.minimumStock');
    }

    if (expired) {
      const today = new Date();
      queryBuilder.andWhere('inventory.expiryDate < :today', { today });
    }

    if (expiryDateFrom) {
      queryBuilder.andWhere('inventory.expiryDate >= :expiryDateFrom', { expiryDateFrom });
    }

    if (expiryDateTo) {
      queryBuilder.andWhere('inventory.expiryDate <= :expiryDateTo', { expiryDateTo });
    }

    queryBuilder.orderBy('inventory.itemName', 'ASC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async updateStock(id: string, newStock: number): Promise<void> {
    const item = await this.findById(id);
    if (!item) return;

    const newStatus =
      newStock <= 0
        ? ItemStatus.OUT_OF_STOCK
        : newStock <= item.minimumStock
          ? ItemStatus.ACTIVE
          : ItemStatus.ACTIVE;

    await this.inventoryRepository.update(id, {
      currentStock: newStock,
      status: newStatus,
    });
  }

  async addStock(id: string, quantity: number): Promise<void> {
    const item = await this.findById(id);
    if (!item) return;

    const newStock = item.currentStock + quantity;
    await this.updateStock(id, newStock);
  }

  async reduceStock(id: string, quantity: number): Promise<void> {
    const item = await this.findById(id);
    if (!item) return;

    const newStock = Math.max(0, item.currentStock - quantity);
    await this.updateStock(id, newStock);
  }

  async deactivateItem(id: string): Promise<void> {
    await this.inventoryRepository.update(id, {
      isActive: false,
      status: ItemStatus.INACTIVE,
    });
  }

  async generateItemCode(): Promise<string> {
    const count = await this.inventoryRepository.count();
    const paddedCount = (count + 1).toString().padStart(4, '0');
    return `ITM${paddedCount}`;
  }

  async getTotalValue(): Promise<number> {
    const result = await this.inventoryRepository
      .createQueryBuilder('inventory')
      .select('SUM(inventory.currentStock * inventory.costPrice)', 'total')
      .where('inventory.isActive = :isActive', { isActive: true })
      .getRawOne();

    return parseInt(result?.total || '0', 10);
  }
}
