import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import { Transport } from '@nestjs/microservices';
dotenv.config();
async function bootstrap(){
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT || 3003);
  app.connectMicroservice({ transport: Transport.RMQ, options: { urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmqs:5672'], queue: 'user_queue', queueOptions: { durable: true } } });
  await app.startAllMicroservices();
  console.log('Email service started');
}
bootstrap();
