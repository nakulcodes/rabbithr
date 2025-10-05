// import { Entity, Column, OneToMany, Index, Relation } from 'typeorm';
// import BaseEntity from './base.entity';
// import { User } from './user.entity';

// @Entity('roles')
// export class Role extends BaseEntity {
//   @Column({ type: 'varchar', length: 100, unique: true })
//   @Index()
//   name!: string;

//   @Column({ type: 'varchar', length: 150, nullable: true })
//   displayName?: string;

//   @Column({ type: 'text', nullable: true })
//   description?: string;

//   @Column({ type: 'boolean', default: true })
//   isActive!: boolean;

//   @Column({ type: 'boolean', default: false })
//   isSystem!: boolean;

//   // For now, keep permissions as JSONB array until we fully migrate
//   @Column({ type: 'jsonb', default: [] })
//   permissions!: string[];

//   @OneToMany(() => User, (user) => user.role)
//   users?: Relation<User[]>;
// }
