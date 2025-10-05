import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { BaseRepository } from './base.repository';
import { OrganizationType, OrganizationStatus } from '@src/common/constants/enum';

@Injectable()
export class OrganizationRepository extends BaseRepository<Organization> {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {
    super(organizationRepository);
  }

  async findByDomain(domain: string): Promise<Organization | null> {
    return this.organizationRepository.findOne({
      where: { domain },
    });
  }

  async findBySlug(slug: string): Promise<Organization | null> {
    return this.organizationRepository.findOne({
      where: { slug },
    });
  }

  async createOrganization(data: {
    name: string;
    domain: string;
    slug: string;
    type: OrganizationType;
    logoUrl?: string;
    websiteUrl?: string;
  }): Promise<Organization> {
    const organization = this.organizationRepository.create(data);
    return this.organizationRepository.save(organization);
  }

  async generateUniqueSlug(baseSlug: string): Promise<string> {
    let slug = baseSlug;
    let counter = 1;

    while (await this.findBySlug(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }

  async findOrganizationWithUsers(id: string): Promise<Organization | null> {
    return this.organizationRepository.findOne({
      where: { id },
      relations: ['users'],
    });
  }

  async findActiveOrganizations(): Promise<Organization[]> {
    return this.organizationRepository.find({
        where: { status: OrganizationStatus.ACTIVE },
      order: { createdAt: 'DESC' },
    });
  }

  async updateOrganization(id: string, data: Partial<Organization>): Promise<Organization> {
    await this.organizationRepository.update(id, data);
    const updatedOrganization = await this.organizationRepository.findOne({
      where: { id },
    });

    if (!updatedOrganization) {
      throw new Error('Organization not found');
    }

    return updatedOrganization;
  }
}