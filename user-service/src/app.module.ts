import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { User } from './user.entity';
import { OutboxEvent } from './outbox.entity';
import { OutboxProcessor } from './outbox.processor';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'admin',
      database: process.env.DB_NAME || 'user_db',
      entities: [User, OutboxEvent],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([User, OutboxEvent]),
    ScheduleModule.forRoot(),
  ],
  controllers: [UserController],
  providers: [UserService, OutboxProcessor],
})
export class AppModule {}
