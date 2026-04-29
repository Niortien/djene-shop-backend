import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from '../../payments/entities/payment.entity';
import { OrderStatus } from '../enums/order-status.enum';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column({ unique: true })
  @ApiProperty({ example: 'ORD-20250424-0001' })
  orderNumber: string;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @Column('decimal', { precision: 10, scale: 2 })
  @ApiProperty({ example: 35000, description: 'Sous-total produits en FCFA' })
  subtotal: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  @ApiProperty({ example: 2000, description: 'Frais de livraison en FCFA' })
  shippingFee: number;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  @ApiProperty({ example: 0, description: 'Réduction appliquée en FCFA' })
  discount: number;

  @Column('decimal', { precision: 10, scale: 2 })
  @ApiProperty({ example: 37000, description: 'Montant total en FCFA' })
  total: number;

  @Column('jsonb', { nullable: true })
  @ApiProperty({ description: 'Adresse de livraison complète', nullable: true })
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    postalCode?: string;
  } | null;

  @Column('text', { nullable: true })
  @ApiProperty({ nullable: true })
  notes: string | null;

  @Column({ type: 'date', nullable: true })
  @ApiProperty({ example: '2026-05-10', nullable: true, description: 'Date de livraison estimée' })
  estimatedDeliveryDate: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  @ApiProperty({ nullable: true, description: 'Date effective de livraison' })
  deliveredAt: Date | null;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  // ─── Relations ────────────────────────────────────────────────────────────────
  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn()
  user: User;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true, eager: true })
  items: OrderItem[];

  @OneToOne(() => Payment, (payment) => payment.order, { nullable: true })
  payment: Payment | null;
}
