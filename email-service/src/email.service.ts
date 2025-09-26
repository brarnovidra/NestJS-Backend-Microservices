import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter;
  
  constructor(){
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'mailhog',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: true,
      auth: {
        user: process.env.SMTP_USER || 'your-email@gmail.com',
        pass: process.env.SMTP_PASS || 'your-password',
      },
    });
  }
  
  async sendWelcomeEmail(email: string, fullName?: string){
    try{
      await this.transporter.sendMail({
        from: '"Our App" <no-reply@ourapp.com>',
        to: email,
        subject: 'Welcome!',
        text: `Hello ${fullName || 'User'}, welcome!`,
      });
      this.logger.log(`Email sent to ${email}`);
    }catch(err){
      this.logger.error('Failed to send email', err);
    }
  }
}
