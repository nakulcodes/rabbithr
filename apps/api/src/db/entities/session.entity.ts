import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';

@Entity('sessions')
@Index(['token'], { unique: true })
@Index(['userId', 'isActive'])
export class Session extends BaseEntity {
  @Column({ type: 'varchar', length: 500, unique: true })
  token!: string;

  @ManyToOne(() => User, (user) => user.sessions, { onDelete: 'CASCADE' })
  @JoinColumn()
  user!: Relation<User>;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'timestamp' })
  expiresAt!: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  ipAddress?: string;

  @Column({ type: 'text', nullable: true })
  userAgent?: string;
}
