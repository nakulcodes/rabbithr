import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';

export enum TokenType {
  SESSION = 'session',
  REFRESH = 'refresh',
}

@Entity('sessions')
@Index(['token'], { unique: true })
@Index(['userId', 'isActive'])
@Index(['userId', 'tokenType'])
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

  @Column({
    type: 'enum',
    enum: TokenType,
    default: TokenType.SESSION,
  })
  tokenType!: TokenType;

  @Column({ type: 'varchar', length: 500, nullable: true })
  deviceInfo?: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  loginAt!: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  lastActivityAt!: Date;
}
