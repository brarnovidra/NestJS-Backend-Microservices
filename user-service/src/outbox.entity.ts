import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
@Entity('outbox_events')
export class OutboxEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Column()
  type: string;
  @Column('jsonb')
  payload: any;
  @Column({ default: 'PENDING' })
  status: string;
  @CreateDateColumn()
  createdAt: Date;
}
