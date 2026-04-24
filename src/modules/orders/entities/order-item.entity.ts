import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Order } from './order.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @ApiProperty({ example: 2 })
  quantity: number;

  @Column('decimal', { precision: 10, scale: 2 })
  @ApiProperty({ example: 25000, description: 'Prix unitaire au moment de la commande' })
  unitPrice: number;

  @Column('decimal', { precision: 10, scale: 2 })
  @ApiProperty({ example: 50000 })
  totalPrice: number;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ nullable: true, example: 'L' })
  selectedSize: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ nullable: true, example: 'Noir' })
  selectedColor: string | null;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn()
  order: Order;

  @ManyToOne(() => Product, { eager: true, onDelete: 'SET NULL', nullable: true })
  @JoinColumn()
  product: Product;
}
