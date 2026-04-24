import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from './product.entity';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @ApiProperty({ example: 'Joggings' })
  name: string;

  @Column({ unique: true })
  @ApiProperty({ example: 'joggings' })
  slug: string;

  @Column('text', { nullable: true })
  @ApiProperty({ nullable: true })
  description: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ nullable: true })
  imageUrl: string | null;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];
}
