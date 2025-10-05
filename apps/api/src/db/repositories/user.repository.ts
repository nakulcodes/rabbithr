import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { BaseRepository } from './base.repository';

export interface UserFilters {
  skip: number;
  limit: number;
  search?: string | undefined;
  isActive?: boolean | undefined;
  userType?: undefined;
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

  async createAndSaveUserWithOrganization(data: Partial<User>, organizationId: string): Promise<User> {
    const newUser = this.userRepository.create({ ...data, organizationId });
    return this.userRepository.save(newUser);
  }

  // ✅ Added: Save an existing user (used for reactivation)
  async saveEntity(user: User): Promise<User> {
    return this.userRepository.save(user);
  }


  async findUserForAuthGuard(id: string, organizationId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id, organizationId },
      cache: {
        id: `user-${id}`,
        milliseconds: 60 * 60 * 24, // 24 hours
      },
    });
  }

  async findByEmailAndOrganizationId(email: string, organizationId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email, organizationId },
      withDeleted: true, 
    });
  }

  async findByEmailWithRole(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
    });
  }

  // async findActiveUsers(): Promise<User[]> {
  //   return this.userRepository.find({
  //     where: { isActive: true },
  //     relations: { organization: true },
  //   });
  // }

  // async findAndCountActiveUsers(skip: number, take: number): Promise<[User[], number]> {
  //   return this.userRepository.findAndCount({
  //     where: { isActive: true },
  //     relations: { organization: true },
  //     skip,
  //     take,
  //     order: { createdAt: 'DESC' },
  //   });
  // }

  async findById(id: string, options: FindOneOptions<User> = {}): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      ...options,
    });
  }

  async findByIdWithRelations(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        status: true,
      },
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, {
      lastLoginAt: new Date(),
    });
  }

  // async deactivateUser(id: string): Promise<void> {
  //   await this.userRepository.update(id, {
  //     isActive: false,
  //   });
  // }

  // async findSuperAdmins(): Promise<User[]> {
  //   return this.userRepository.find({
  //     // where: { isSuperAdmin: true },
  //     relations: { organization: true },
  //   });
  // }

  async findUsersWithFilters(filters: UserFilters): Promise<[User[], number]> {
    const { skip, limit, search, isActive, userType, role } = filters;

    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.organization', 'organization');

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

    // if (role) {
    //   // queryBuilder.andWhere('organization.name ILIKE :organization', { organization: `%${organization}%` });
    // }

    queryBuilder.orderBy('user.createdAt', 'DESC').skip(skip).take(limit);

    return queryBuilder.getManyAndCount();
  }

  async findByIdAndOrganizationId(id: string, organizationId: string, options: FindOneOptions<User> = {}): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id, organizationId },
      ...options,
    });
  }
}
