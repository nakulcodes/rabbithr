import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRepository, UserFilters } from '@src/db/repositories/user.repository';
import { RoleRepository } from '@src/db/repositories/role.repository';
import { CreateUserDto, UpdateUserDto, UserQueryDto } from '@template/shared';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly roleRepository: RoleRepository,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const { email, password, roleId, ...rest } = createUserDto;

    // 1️⃣ Check if user already exists (including soft-deleted users)
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      if (existingUser.deletedAt) {
        // 2️⃣ Reactivate the soft-deleted user instead of creating a new one
        existingUser.deletedAt = null;
        existingUser.isActive = true;
        existingUser.roleId = roleId;
        existingUser.firstName = rest.firstName;
        existingUser.lastName = rest.lastName;
        existingUser.userType = rest.userType;
        existingUser.password = await bcrypt.hash(password, 10);

        const reactivatedUser = await this.userRepository.saveEntity(existingUser);
        const { password: _password, ...userWithoutPassword } = reactivatedUser;
        return userWithoutPassword;
      }

      // 3️⃣ If user exists and is active → throw error
      throw new ConflictException('User with this email already exists');
    }

    // 4️⃣ Validate role exists
    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // 5️⃣ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6️⃣ Create a brand new user using repository helper
    const user = await this.userRepository.createEntity({
      ...rest,
      email,
      password: hashedPassword,
      roleId,
      isSuperAdmin: false,
      isActive: true,
    });

    // 7️⃣ Return user without password
    const { password: _password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async findAll(queryParams: UserQueryDto, hasReadPermission: boolean = false) {
    const { page = 1, limit = 10, search, isActive, userType, role } = queryParams;

    const skip = (page - 1) * limit;

    const filters: UserFilters = {
      skip,
      limit,
      search,
      isActive,
      userType,
      role,
    };

    const [users, total] = await this.userRepository.findUsersWithFilters(filters);

    const items = users.map((user) => {
      const { password: _password, ...userWithoutPassword } = user;

      // If user only has search permission, return limited fields
      if (!hasReadPermission) {
        return {
          id: userWithoutPassword.id,
          firstName: userWithoutPassword.firstName,
          lastName: userWithoutPassword.lastName,
          email: userWithoutPassword.email,
          userType: userWithoutPassword.userType,
          isActive: userWithoutPassword.isActive,
        };
      }

      // Return full user data for read permission
      return userWithoutPassword;
    });

    return {
      items,
      total,
    };
  }

  async findOne(id: string) {
    const user = await this.userRepository.findByIdWithRelations(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const { password: _password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async update(id: string, updateUserDto: UpdateUserDto, currentUserId: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent editing system users
    if (user.isSuperAdmin && user.id !== currentUserId) {
      throw new BadRequestException('Cannot edit super admin user');
    }

    const { password, email, roleId, ...rest } = updateUserDto;

    // Check email uniqueness if changing
    if (email && email !== user.email) {
      const existingUser = await this.userRepository.findByEmail(email);
      if (existingUser) {
        throw new ConflictException('Email already in use');
      }
    }

    // Validate role if changing
    if (roleId && roleId !== user.roleId) {
      const role = await this.roleRepository.findById(roleId);
      if (!role) {
        throw new NotFoundException('Role not found');
      }
    }

    // Hash password if changing
    let hashedPassword: string | undefined;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // Update user
    await this.userRepository.update(id, {
      ...rest,
      ...(email && { email }),
      ...(roleId && { roleId }),
      ...(hashedPassword && { password: hashedPassword }),
    });

    return this.findOne(id);
  }

  async remove(id: string, currentUserId: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent deleting own account
    if (id === currentUserId) {
      throw new BadRequestException('Cannot delete your own account');
    }

    // Prevent deleting super admin
    if (user.isSuperAdmin) {
      throw new BadRequestException('Cannot delete super admin user');
    }

    await this.userRepository.softDelete(id);
    return { message: 'User deleted successfully' };
  }
}
