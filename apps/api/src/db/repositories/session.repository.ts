import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Session } from '../entities/session.entity';
import { BaseRepository } from './base.repository';

@Injectable()
export class SessionRepository extends BaseRepository<Session> {
  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
  ) {
    super(sessionRepository);
  }

  async findByToken(token: string): Promise<Session | null> {
    return this.sessionRepository.findOne({
      where: { token, isActive: true },
      relations: {
        user: {
          role: true,
        },
      },
    });
  }

  async findActiveByUserId(userId: string): Promise<Session[]> {
    return this.sessionRepository.find({
      where: { userId, isActive: true },
    });
  }

  async deactivateSession(token: string): Promise<void> {
    await this.sessionRepository.update({ token }, { isActive: false });
  }

  async deactivateUserSessions(userId: string): Promise<void> {
    await this.sessionRepository.update({ userId }, { isActive: false });
  }

  async deleteExpiredSessions(): Promise<void> {
    await this.sessionRepository.delete({
      expiresAt: LessThan(new Date()),
    });
  }
}
