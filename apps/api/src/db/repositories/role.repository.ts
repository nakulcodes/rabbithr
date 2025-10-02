import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';
import { BaseRepository } from './base.repository';

@Injectable()
export class RoleRepository extends BaseRepository<Role> {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {
    super(roleRepository);
  }

  async findByName(name: string): Promise<Role | null> {
    return this.roleRepository.findOne({
      where: { name },
    });
  }

  async findNonSystemRoles(): Promise<Role[]> {
    return this.roleRepository.find({
      where: { isSystem: false },
    });
  }

  async findSystemRoles(): Promise<Role[]> {
    return this.roleRepository.find({
      where: { isSystem: true },
    });
  }

  async findAndCountRoles(skip: number, take: number): Promise<[Role[], number]> {
    return this.roleRepository.findAndCount({
      skip,
      take,
      order: { createdAt: 'DESC' },
    });
  }

  async hasPermission(roleId: string, permission: string): Promise<boolean> {
    const role = await this.findById(roleId);
    if (!role) return false;
    return role.permissions.includes(permission);
  }
}
