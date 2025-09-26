import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import axios from 'axios';
import * as jwt from 'jsonwebtoken'
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  private userServiceUrl = process.env.USER_SERVICE_URL || 'http://user-service:3002';
  private privateKey: string;
  constructor() {
    const keyPath = process.env.JWT_PRIVATE_KEY_PATH || path.join(process.cwd(), 'keys', 'private.pem');
    try {
      this.privateKey = fs.readFileSync(keyPath, 'utf8');
    } catch (e) {
      this.privateKey = process.env.JWT_PRIVATE_KEY || '';
    }
  }

  private signToken(payload: any) {
    return jwt.sign(payload, this.privateKey, { algorithm: 'HS256', expiresIn: Number(process.env.JWT_ACCESS_EXPIRES) || 15 });
  }

  async register(payload: any) {
    try {
      const res = await axios.post(`${this.userServiceUrl}/api/users`, payload);

      if (res.status !== 201) {
        throw new BadRequestException('User creation failed');
      }

      const user = res.data.data || res.data;
      const accessToken = this.signToken({ sub: user.id, email: user.email });
      const refreshToken = uuidv4() + uuidv4();

      return {
        statusCode: 201,
        message: 'User registered',
        data: { user, accessToken, refreshToken },
      };

    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const msg = error.response?.data?.message || error.message;
        throw new BadRequestException(`Failed to register user: ${msg}`);
      }

      throw new BadRequestException(error.message || 'An unexpected error occurred');
    }
  }

  async login(payload: any) {
    try {
      const res = await axios.post(`${this.userServiceUrl}/api/users/login`, payload);

      if (res.status !== 201) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const user = res.data.data;
      const accessToken = this.signToken({ sub: user.id, email: user.email });
      const refreshToken =  uuidv4() + uuidv4();

      return { statusCode: 200, message: 'Logged in', data: { user, accessToken, refreshToken } };
    } catch (error: any) {
      // Tangani error dari axios atau lain-lain
      if (error.response) {
        // Jika server merespon dengan error, ambil pesan dari response
        const message = error.response.data?.message || 'Invalid credentials';
        throw new UnauthorizedException(message);
      } else if (error.request) {
        // Jika request dibuat tapi tidak ada response
        throw new UnauthorizedException('No response from user service');
      } else {
        // Error lain, misalnya error kode sign token dll
        throw new UnauthorizedException(error.message || 'Login failed');
      }
    }
  }

}
