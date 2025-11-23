import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from './entities/user.entity';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOkResponse({ type: UserResponseDto, isArray: true })
  @Get()
  @Roles(UserRole.ADMIN)
  getAll(): Promise<UserResponseDto[]> {
    return this.usersService.listUsers();
  }

  @ApiOkResponse({ type: UserResponseDto, isArray: true })
  @Get('assignable/list')
  @Roles(
    UserRole.ADMIN,
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.LOGISTICIAN,
  )
  getAssignable(): Promise<UserResponseDto[]> {
    return this.usersService.listUsers();
  }

  @ApiOkResponse({ type: UserResponseDto })
  @Get(':id')
  @Roles(UserRole.ADMIN)
  getById(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<UserResponseDto> {
    return this.usersService.getUser(id);
  }

  @ApiCreatedResponse({ type: UserResponseDto })
  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.createUser(dto);
  }

  @ApiOkResponse({ type: UserResponseDto })
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateUser(id, dto);
  }

  @HttpCode(204)
  @ApiNoContentResponse({ description: 'User removed' })
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async remove(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    await this.usersService.removeUser(id);
  }
}
