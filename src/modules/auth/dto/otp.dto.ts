import { IsString, IsNotEmpty, Length, IsMobilePhone } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestOtpDto {
  @IsMobilePhone(undefined, {}, { message: 'Numéro de téléphone invalide' })
  @IsNotEmpty()
  @ApiProperty({ example: '+221771234567' })
  phone: string;
}

export class VerifyOtpDto {
  @IsMobilePhone(undefined, {}, { message: 'Numéro de téléphone invalide' })
  @IsNotEmpty()
  @ApiProperty({ example: '+221771234567' })
  phone: string;

  @IsString()
  @IsNotEmpty()
  @Length(6, 6, { message: 'Le code OTP doit contenir exactement 6 chiffres' })
  @ApiProperty({ example: '123456' })
  otp: string;
}
