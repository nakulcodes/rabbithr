import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { IsNull } from 'typeorm';
import { RoleRepository } from '@src/db/repositories/role.repository';
import { CreateRoleDto, UpdateRoleDto, isValidPermission } from '@template/shared';
import { UserRepository } from '@src/db/repositories/user.repository';

@Injectable()
export class RoleService {
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const { name, permissions } = createRoleDto;

    // Check if role exists (including soft-deleted)
    const existingRole = await this.roleRepository.findOne({
      where: { name },
      withDeleted: true, // include soft-deleted
    });

    if (existingRole) {
      if (existingRole.deletedAt) {
        // Reactivate soft-deleted role
        existingRole.deletedAt = null;
        existingRole.isSystem = false;
        existingRole.permissions = permissions;
        existingRole.name = name;
        const roleEntity = await this.roleRepository.update(existingRole.id, existingRole);
        return roleEntity;
      } else {
        throw new ConflictException('Role with this name already exists');
      }
    }

    // Validate permissions
    const invalidPermissions = permissions.filter((p) => !isValidPermission(p));
    if (invalidPermissions.length > 0) {
      throw new BadRequestException(`Invalid permissions: ${invalidPermissions.join(', ')}`);
    }

    // Create role entity
    const roleEntity = this.roleRepository.create({
      ...createRoleDto,
      isSystem: false,
    });

    return roleEntity;
  }

  async findAll(page: number = 1, limit: number = 10, hasReadPermission: boolean = false) {
    const skip = (page - 1) * limit;
    const [roles, total] = await this.roleRepository.findAndCountRoles(skip, limit);

    const items = roles.map((role) => {
      // If user only has search permission, return limited fields
      if (!hasReadPermission) {
        return {
          id: role.id,
          name: role.name,
          description: role.description,
          isSystem: role.isSystem,
        };
      }

      // Return full role data for read permission
      return role;
    });

    return { items, total };
  }

  async findOne(id: string) {
    const role = await this.roleRepository.findById(id);
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.roleRepository.findById(id);
    if (!role) throw new NotFoundException('Role not found');

    if (role.isSystem) throw new BadRequestException('Cannot edit system roles');

    const { name, permissions } = updateRoleDto;

    // Check uniqueness if changing name
    if (name && name !== role.name) {
      const existingRole = await this.roleRepository.findByName(name);
      if (existingRole) throw new ConflictException('Role name already in use');
    }

    // Validate permissions if provided
    if (permissions) {
      const invalidPermissions = permissions.filter((p) => !isValidPermission(p));
      if (invalidPermissions.length > 0) {
        throw new BadRequestException(`Invalid permissions: ${invalidPermissions.join(', ')}`);
      }
    }

    await this.roleRepository.update(id, updateRoleDto);
    return this.roleRepository.findById(id);
  }

  async remove(id: string) {
    const role = await this.roleRepository.findById(id);
    if (!role) throw new NotFoundException('Role not found');
    if (role.isSystem) throw new BadRequestException('Cannot delete system roles');

    const usersWithRole = await this.userRepository.count({
      where: { roleId: role.id, deletedAt: IsNull() },
    });

    if (usersWithRole > 0)
      throw new BadRequestException('Cannot delete role that is assigned to users');

    await this.roleRepository.softDelete(id);
    return { message: 'Role deleted successfully' };
  }

  async getPermissions() {
    const { getAllPermissions } = await import('@template/shared');
    return getAllPermissions();
  }
}
