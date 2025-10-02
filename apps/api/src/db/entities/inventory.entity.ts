import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';

export enum ItemType {
  MEDICATION = 'medication',
  EQUIPMENT = 'equipment',
  SUPPLIES = 'supplies',
  OTHER = 'other',
}

export enum ItemStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  OUT_OF_STOCK = 'out_of_stock',
}

@Entity('inventory')
export class Inventory extends BaseEntity {
  @Column({ type: 'varchar', length: 50, unique: true })
  @Index()
  itemCode!: string;

  @Column({ type: 'varchar', length: 255 })
  @Index()
  itemName!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: ItemType })
  @Index()
  itemType!: ItemType;

  @Column({ type: 'enum', enum: ItemStatus, default: ItemStatus.ACTIVE })
  @Index()
  status!: ItemStatus;

  // Stock Information
  @Column({ type: 'integer', default: 0 })
  @Index()
  currentStock!: number;

  @Column({ type: 'integer', default: 0 })
  minimumStock!: number;

  @Column({ type: 'varchar', length: 50 })
  unit!: string; // pieces, ml, box, etc.

  // Pricing Information (in paisa)
  @Column({ type: 'integer' })
  costPrice!: number;

  @Column({ type: 'integer' })
  sellingPrice!: number;

  @Column({ type: 'varchar', length: 10, default: 'INR' })
  currency!: string;

  @Column({ type: 'date', nullable: true })
  @Index()
  expiryDate?: Date;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  // Created by User
  @ManyToOne(() => User)
  @JoinColumn()
  createdByUser?: Relation<User>;

  @Column({ type: 'uuid', nullable: true })
  createdByUserId?: string;

  constructor() {
    super();
    this.status = this.status || ItemStatus.ACTIVE;
    this.currentStock = this.currentStock || 0;
    this.minimumStock = this.minimumStock || 0;
    this.costPrice = this.costPrice || 0;
    this.sellingPrice = this.sellingPrice || 0;
    this.currency = this.currency || 'INR';
    this.isActive = this.isActive !== undefined ? this.isActive : true;
  }
}
