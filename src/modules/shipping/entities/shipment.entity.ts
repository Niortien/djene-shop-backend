import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Order } from '../../orders/entities/order.entity';
import { ShipmentStatus } from '../enums/shipment-status.enum';

export interface TrackingEvent {
  status: ShipmentStatus;
  description: string;
  location?: string;
  timestamp: string;
}

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: ShipmentStatus, default: ShipmentStatus.PENDING })
  @ApiProperty({ enum: ShipmentStatus })
  status: ShipmentStatus;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'DAKAR-EXPRESS-001', nullable: true })
  trackingNumber: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Dakar Express Logistics', nullable: true })
  carrier: string | null;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  @ApiProperty({ example: 2000, description: 'Frais de livraison en FCFA' })
  shippingFee: number;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Dakar', nullable: true })
  destinationCity: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Sénégal', nullable: true })
  destinationCountry: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  @ApiProperty({ nullable: true })
  estimatedDeliveryDate: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  @ApiProperty({ nullable: true })
  deliveredAt: Date | null;

  @Column('jsonb', { default: [] })
  @ApiProperty({ type: 'array', description: 'Historique des étapes de livraison' })
  trackingHistory: TrackingEvent[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => Order, { onDelete: 'CASCADE' })
  @JoinColumn()
  order: Order;
}
