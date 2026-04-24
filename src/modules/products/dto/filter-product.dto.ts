import { IsOptional, IsString, IsNumber, IsBoolean, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterProductDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'Recherche par nom ou description', example: 'jogging' })
  search?: string;

  @IsOptional()
  @IsUUID()
  @ApiPropertyOptional({ description: 'Filtrer par catégorie' })
  categoryId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Prix minimum', example: 5000 })
  minPrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Prix maximum', example: 50000 })
  maxPrice?: number;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  @ApiPropertyOptional({ description: 'En stock uniquement', example: true })
  inStock?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  @ApiPropertyOptional({ description: 'Produits mis en avant uniquement', example: false })
  isFeatured?: boolean;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'Trier par',
    enum: ['price', 'createdAt', 'viewCount', 'name'],
    example: 'createdAt',
  })
  sortBy?: 'price' | 'createdAt' | 'viewCount' | 'name';

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], example: 'DESC' })
  sortOrder?: 'ASC' | 'DESC';

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Page courante', example: 1 })
  page?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  @ApiPropertyOptional({ description: 'Nombre de résultats par page', example: 12 })
  limit?: number;
}
