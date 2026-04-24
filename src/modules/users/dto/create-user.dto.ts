import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsEnum,
  IsMobilePhone,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums/user-role.enum';

export class CreateUserDto {
  @IsEmail({}, { message: 'Veuillez fournir un email valide' })
  @IsNotEmpty()
  @ApiProperty({ example: 'client@example.com' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @IsNotEmpty()
  @ApiProperty({ example: 'SecurePass123!' })
  password: string;

  @IsOptional()
  @IsMobilePhone(undefined, { strictMode: false }, { message: 'Numéro de téléphone invalide (format: +221...)' })
  @ApiPropertyOptional({ example: '+221771234567' })
  phone?: string;

  @IsOptional()
  @IsEnum(UserRole)
  @ApiPropertyOptional({ enum: UserRole, default: UserRole.CLIENT })
  role?: UserRole;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Djenebou' })
  firstName?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Diallo' })
  lastName?: string;
}
