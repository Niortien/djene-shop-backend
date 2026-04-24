import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsArray,
  Min,
  IsPositive,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Jogging Premium Streetwear Noir' })
  name: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Jogging streetwear de qualité premium...' })
  description?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  @ApiProperty({ example: 25000, description: 'Prix en FCFA' })
  price: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  @ApiPropertyOptional({ example: 20000 })
  salePrice?: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  @ApiProperty({ example: 50 })
  stock: number;

  @IsOptional()
  @IsUUID()
  @ApiPropertyOptional({ example: 'uuid-of-category' })
  categoryId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ example: ['S', 'M', 'L', 'XL'], type: [String] })
  sizes?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ example: ['Noir', 'Blanc'], type: [String] })
  colors?: string[];

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'SKU-JOGG-001' })
  sku?: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ example: false })
  isFeatured?: boolean;
}
