import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  CreateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from './product.entity';

@Entity('promotions')
export class Promotion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @ApiProperty({ example: 'Soldes Tabaski 2025' })
  name: string;

  @Column('decimal', { precision: 5, scale: 2 })
  @ApiProperty({ example: 20, description: 'Pourcentage de réduction (ex: 20 = 20%)' })
  discountPercent: number;

  @Column({ type: 'timestamptz' })
  @ApiProperty()
  startDate: Date;

  @Column({ type: 'timestamptz' })
  @ApiProperty()
  endDate: Date;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToMany(() => Product, (product) => product.promotions)
  products: Product[];
}
