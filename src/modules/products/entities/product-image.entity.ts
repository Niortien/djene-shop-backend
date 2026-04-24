import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from './product.entity';

@Entity('product_images')
export class ProductImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @ApiProperty({ example: 'https://res.cloudinary.com/djene/image/upload/v1/products/img.jpg' })
  url: string;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'jogging-noir-face', nullable: true })
  altText: string | null;

  @Column({ default: false })
  @ApiProperty({ example: true })
  isPrimary: boolean;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'djene/products/jogging-noir', nullable: true })
  cloudinaryPublicId: string | null;

  @ManyToOne(() => Product, (product) => product.images, { onDelete: 'CASCADE' })
  @JoinColumn()
  product: Product;
}
