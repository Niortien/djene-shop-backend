import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';
import { User } from './entities/user.entity';
import { Profile } from './entities/profile.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Profile)
    private readonly profileRepo: Repository<Profile>,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const exists = await this.userRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Cet email est déjà utilisé');

    const hashedPassword = await argon2.hash(dto.password);

    const profile = this.profileRepo.create({
      firstName: dto.firstName ?? null,
      lastName: dto.lastName ?? null,
    });

    const user = this.userRepo.create({
      email: dto.email,
      password: hashedPassword,
      phone: dto.phone ?? null,
      role: dto.role,
      profile,
    });

    return this.userRepo.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepo.find({ relations: ['profile'] });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['profile', 'orders'],
    });
    if (!user) throw new NotFoundException(`Utilisateur #${id} introuvable`);
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email: email.toLowerCase().trim() },
      relations: ['profile'],
    });
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { phone } });
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    const profile = user.profile ?? this.profileRepo.create();

    Object.assign(profile, {
      firstName: dto.firstName ?? profile.firstName,
      lastName: dto.lastName ?? profile.lastName,
    });

    user.profile = await this.profileRepo.save(profile);
    return this.userRepo.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepo.softRemove(user);
  }

  async setOtp(userId: string, otpCode: string, expiresAt: Date): Promise<void> {
    await this.userRepo.update(userId, { otpCode, otpExpiresAt: expiresAt });
  }

  async clearOtp(userId: string): Promise<void> {
    await this.userRepo.update(userId, { otpCode: null, otpExpiresAt: null });
  }

  async verifyEmail(userId: string): Promise<void> {
    await this.userRepo.update(userId, { isEmailVerified: true });
  }
}
