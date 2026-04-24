import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsNumber,
  IsDateString,
  IsEnum,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ShipmentStatus } from '../enums/shipment-status.enum';

export class CreateShipmentDto {
  @IsUUID()
  @ApiProperty({ description: 'UUID de la commande' })
  orderId: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'DAKAR-EXPRESS-001' })
  trackingNumber?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Dakar Express Logistics' })
  carrier?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  @ApiPropertyOptional({ example: 2000 })
  shippingFee?: number;

  @IsOptional()
  @IsDateString()
  @ApiPropertyOptional({ example: '2025-05-01T00:00:00Z' })
  estimatedDeliveryDate?: string;
}

export class UpdateShipmentStatusDto {
  @IsEnum(ShipmentStatus)
  @ApiProperty({ enum: ShipmentStatus })
  status: ShipmentStatus;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Colis récupéré par le livreur' })
  description: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Entrepôt Dakar Nord' })
  location?: string;
}
