import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UsersService } from '../users/users.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async register(dto: CreateUserDto) {
    const user = await this.usersService.create(dto);
    const token = this.generateToken(user);
    return { user, token };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect');

    const isPasswordValid = await argon2.verify(user.password, dto.password);
    if (!isPasswordValid) throw new UnauthorizedException('Email ou mot de passe incorrect');

    if (!user.isActive) throw new UnauthorizedException('Compte désactivé');

    const token = this.generateToken(user);
    return { user, token };
  }

  async requestOtp(phone: string) {
    const user = await this.usersService.findByPhone(phone);
    if (!user) throw new BadRequestException('Aucun compte associé à ce numéro');

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await this.usersService.setOtp(user.id, otpCode, expiresAt);

    await this.notificationsService.sendSms(
      phone,
      `Votre code de connexion Djenebou Shop : ${otpCode}. Valable 10 minutes.`,
    );

    return { message: 'Code OTP envoyé par SMS' };
  }

  async verifyOtp(phone: string, otp: string) {
    const user = await this.usersService.findByPhone(phone);
    if (!user) throw new BadRequestException('Numéro invalide');

    if (
      !user.otpCode ||
      !user.otpExpiresAt ||
      user.otpCode !== otp ||
      user.otpExpiresAt < new Date()
    ) {
      throw new UnauthorizedException('Code OTP invalide ou expiré');
    }

    await this.usersService.clearOtp(user.id);

    const token = this.generateToken(user);
    return { user, token };
  }

  private generateToken(user: User) {
    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }
}
