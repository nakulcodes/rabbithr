import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserType } from '../../common/constants/user-types.enum';
import { BaseRepository } from './base.repository';

export interface UserFilters {
  skip: number;
  limit: number;
  search?: string | undefined;
  isActive?: boolean | undefined;
  userType?: UserType | undefined;
  role?: string | undefined;
}

@Injectable()
export class UserRepository extends BaseRepository<User> {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super(userRepository);
  }

  // ✅ Added: Create a new user and save
  async createEntity(data: Partial<User>): Promise<User> {
    const newUser = this.userRepository.create(data);
    return this.userRepository.save(newUser);
  }

  // ✅ Added: Save an existing user (used for reactivation)
  async saveEntity(user: User): Promise<User> {
    return this.userRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: { role: true },
      withDeleted: true, // 🔥 include soft-deleted users
    });
  }

  async findByEmailWithRole(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: { role: true },
    });
  }

  async findActiveUsers(): Promise<User[]> {
    return this.userRepository.find({
      where: { isActive: true },
      relations: { role: true },
    });
  }

  async findAndCountActiveUsers(skip: number, take: number): Promise<[User[], number]> {
    return this.userRepository.findAndCount({
      where: { isActive: true },
      relations: { role: true },
      skip,
      take,
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdWithRelations(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: { role: true },
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, {
      lastLoginAt: new Date(),
    });
  }

  async deactivateUser(id: string): Promise<void> {
    await this.userRepository.update(id, {
      isActive: false,
    });
  }

  async findSuperAdmins(): Promise<User[]> {
    return this.userRepository.find({
      where: { isSuperAdmin: true },
      relations: { role: true },
    });
  }

  async findUsersWithFilters(filters: UserFilters): Promise<[User[], number]> {
    const { skip, limit, search, isActive, userType, role } = filters;

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role');

    if (search) {
      queryBuilder.andWhere(
        '(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('user.isActive = :isActive', { isActive });
    }

    if (userType) {
      queryBuilder.andWhere('user.userType = :userType', { userType });
    }

    if (role) {
      queryBuilder.andWhere('role.name ILIKE :role', { role: `%${role}%` });
    }

    queryBuilder.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }
}
