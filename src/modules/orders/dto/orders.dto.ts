import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsInt,
  Min,
  ValidateNested,
  IsObject,
  IsMobilePhone,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ShippingAddressDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Djenebou Diallo' })
  fullName: string;

  @IsMobilePhone(undefined, {})
  @ApiProperty({ example: '+221771234567' })
  phone: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'HLM, Villa 45, Dakar' })
  address: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Dakar' })
  city: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Sénégal' })
  country: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: '12000' })
  postalCode?: string;
}

export class CreateOrderDto {
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  @ApiPropertyOptional({ type: ShippingAddressDto })
  shippingAddress?: ShippingAddressDto;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Livraison urgente svp' })
  notes?: string;
}

export class AddToCartDto {
  @IsUUID()
  @ApiProperty({ example: 'uuid-of-product' })
  productId: string;

  @IsInt()
  @Min(1)
  @ApiProperty({ example: 2 })
  quantity: number;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'L' })
  selectedSize?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Noir' })
  selectedColor?: string;
}

export class UpdateOrderStatusDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ enum: ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] })
  status: string;
}
