import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hash, compare } from 'bcryptjs';
import { UserEntity, UserRole } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

const PASSWORD_SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  async listUsers(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.find();
    return users.map((user) => this.toResponseDto(user));
  }

  async findById(id: string): Promise<UserEntity> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  async getUser(id: string): Promise<UserResponseDto> {
    const user = await this.findById(id);
    return this.toResponseDto(user);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.usersRepository.findOne({
      where: { email: email.trim().toLowerCase() },
    });
  }

  async createUser(dto: CreateUserDto): Promise<UserResponseDto> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const exists = await this.findByEmail(normalizedEmail);
    if (exists) {
      throw new ConflictException('User with provided email already exists');
    }

    const entity = this.usersRepository.create({
      fullName: dto.fullName,
      email: normalizedEmail,
      phone: dto.phone,
      role: dto.role,
      isActive: dto.isActive ?? true,
      passwordHash: await this.hashPassword(dto.password),
    });

    const created = await this.usersRepository.save(entity);
    return this.toResponseDto(created);
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.findById(id);

    if (dto.email && dto.email.trim().toLowerCase() !== user.email) {
      const duplicate = await this.findByEmail(dto.email);
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException('User with provided email already exists');
      }
      user.email = dto.email.trim().toLowerCase();
    }

    if (dto.fullName) user.fullName = dto.fullName;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.role) user.role = dto.role;
    if (dto.isActive !== undefined) user.isActive = dto.isActive;
    if (dto.password) {
      user.passwordHash = await this.hashPassword(dto.password);
    }

    const saved = await this.usersRepository.save(user);
    return this.toResponseDto(saved);
  }

  async removeUser(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserEntity | null> {
    const user = await this.findByEmail(email);
    if (!user || !user.isActive) {
      return null;
    }
    const isMatch = await compare(password, user.passwordHash);
    return isMatch ? user : null;
  }

  async upsertSeedUser(
    fullName: string,
    email: string,
    role: UserRole,
    password: string,
  ): Promise<UserEntity> {
    const normalizedEmail = email.trim().toLowerCase();
    let user = await this.findByEmail(normalizedEmail);
    if (!user) {
      user = this.usersRepository.create({
        fullName,
        email: normalizedEmail,
        role,
        isActive: true,
        passwordHash: await this.hashPassword(password),
      });
    } else {
      user.fullName = fullName;
      user.role = role;
      user.isActive = true;
      user.passwordHash = await this.hashPassword(password);
    }
    return this.usersRepository.save(user);
  }

  private async hashPassword(password: string): Promise<string> {
    return hash(password, PASSWORD_SALT_ROUNDS);
  }

  public toResponseDto(entity: UserEntity): UserResponseDto {
    const { passwordHash, ...rest } = entity;
    void passwordHash;
    return rest as UserResponseDto;
  }
}
