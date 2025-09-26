import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OutboxEvent } from './outbox.entity';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';

@Injectable()
export class OutboxProcessor {
  private client: ClientProxy;
  private readonly logger = new Logger(OutboxProcessor.name);

  constructor(@InjectRepository(OutboxEvent) private outboxRepo: Repository<OutboxEvent>) {
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmqs:5672'],
        queue: 'user_queue',
        queueOptions: { durable: true },
      },
    });
  }

  // @Cron('*/10 * * * * *') // every 10 seconds for demo
  // async handleOutbox() {
  //   const pending = await this.outboxRepo.find({ where: { status: 'PENDING' }, take: 20 });
  //   for (const ev of pending) {
  //     try {
  //       const conn = await amqplib.connect(process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmqs:5672');
  //       const ch = await conn.createChannel();
  //       await ch.assertQueue('user_queue', { durable: true });
  //       ch.sendToQueue('user_queue', Buffer.from(JSON.stringify(ev.payload)), { persistent: true });
  //       await ch.close();
  //       await conn.close();
  //       ev.status = 'SENT';
  //       await this.outboxRepo.save(ev);
  //       this.logger.log(`Published outbox event ${ev.id}`);
  //     } catch (err) {
  //       this.logger.error('Failed to publish outbox event', err);
  //       ev.status = 'FAILED';
  //       await this.outboxRepo.save(ev);
  //     }
  //   }
  // }

  @Cron('*/10 * * * * *')
  async handleOutbox() {
    const pending = await this.outboxRepo.find({ where: { status: 'PENDING' }, take: 20 });

    for (const ev of pending) {
      try {

        await this.client.emit(ev.type, ev.payload).toPromise();

        ev.status = 'SENT';
        await this.outboxRepo.save(ev);
        this.logger.log(`Published outbox event ${ev.id}`);
      } catch (err) {
        this.logger.error('Failed to publish outbox event', err);
        ev.status = 'FAILED';
        await this.outboxRepo.save(ev);
      }
    }
  }
}
