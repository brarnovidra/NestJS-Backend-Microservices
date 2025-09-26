import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';
import { OutboxEvent } from './outbox.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private repo: Repository<User>,
    @InjectRepository(OutboxEvent) private outboxRepo: Repository<OutboxEvent>,
  ) {}

  async create(payload: { email: string; password: string; fullName?: string }){
    const existing = await this.repo.findOne({ where: { email: payload.email } });
    if(existing) throw new BadRequestException('Email already registered');
    const hash = await bcrypt.hash(payload.password, 10);
    const user = this.repo.create({ ...payload, password: hash });
    const saved = await this.repo.save(user);
    
    // write event to outbox
    const out = this.outboxRepo.create({ type: 'user.created', payload: { userId: saved.id, email: saved.email, fullName: saved.fullName } });
    
    await this.outboxRepo.save(out);
    return { statusCode:201, message:'User created', data: saved };
  }

  async login(payload: any){
    const user = await this.repo.findOne({ where: { email: payload.email } });
    if(!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(payload.password, user.password);
    if(!ok) throw new UnauthorizedException('Invalid credentials');
    return { statusCode:200, message:'OK', data: { id: user.id, email: user.email, fullName: user.fullName } };
  }

  async findOne(id: string){ return this.repo.findOneBy({ id }); }
}
