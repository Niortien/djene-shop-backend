import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Category } from './category.entity';
import { ProductImage } from './product-image.entity';
import { Promotion } from './promotion.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column()
  @ApiProperty({ example: 'Jogging Premium Streetwear' })
  name: string;

  @Column('text', { nullable: true })
  @ApiProperty({ example: 'Jogging de qualité premium, coupe slim...', nullable: true })
  description: string | null;

  @Column('decimal', { precision: 10, scale: 2 })
  @ApiProperty({ example: 25000, description: 'Prix en FCFA' })
  price: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  @ApiProperty({ example: 20000, description: 'Prix promotionnel en FCFA', nullable: true })
  salePrice: number | null;

  @Column({ default: 0 })
  @ApiProperty({ example: 50, description: 'Quantité en stock' })
  stock: number;

  @Column({ default: true })
  @ApiProperty({ example: true })
  isActive: boolean;

  @Column({ default: false })
  @ApiProperty({ example: false })
  isFeatured: boolean;

  @Column({ type: 'simple-array', nullable: true })
  @ApiProperty({ example: ['S', 'M', 'L', 'XL'], type: [String], nullable: true })
  sizes: string[] | null;

  @Column({ type: 'simple-array', nullable: true })
  @ApiProperty({ example: ['Noir', 'Blanc', 'Gris'], type: [String], nullable: true })
  colors: string[] | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'SKU-JOGG-001', nullable: true })
  sku: string | null;

  @Column({ default: 0 })
  @ApiProperty({ example: 120 })
  viewCount: number;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  // ─── Relations ────────────────────────────────────────────────────────────────
  @ManyToOne(() => Category, (category) => category.products, {
    eager: true,
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn()
  category: Category | null;

  @OneToMany(() => ProductImage, (image) => image.product, {
    cascade: true,
    eager: true,
  })
  images: ProductImage[];

  @ManyToMany(() => Promotion, (promo) => promo.products)
  @JoinTable({ name: 'product_promotions' })
  promotions: Promotion[];
}
