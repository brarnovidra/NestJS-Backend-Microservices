import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { UserService } from './user.service';
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Post()
  async create(@Body() body: any){ return this.userService.create(body); }
  @Post('login')
  async login(@Body() body: any){ return this.userService.login(body); }
  @Get(':id')
  async getOne(@Param('id') id: string){ return this.userService.findOne(id); }
}
