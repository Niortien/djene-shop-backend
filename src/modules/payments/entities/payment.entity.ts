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
import { PaymentStatus } from '../enums/payment-status.enum';
import { PaymentProvider } from '../enums/payment-provider.enum';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty()
  id: string;

  @Column({ type: 'enum', enum: PaymentProvider })
  @ApiProperty({ enum: PaymentProvider })
  provider: PaymentProvider;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  @ApiProperty({ enum: PaymentStatus })
  status: PaymentStatus;

  @Column('decimal', { precision: 10, scale: 2 })
  @ApiProperty({ example: 37000, description: 'Montant payé en FCFA' })
  amount: number;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'TXN-CINETPAY-ABC123', nullable: true })
  transactionId: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'ref-unique-abc123', nullable: true })
  paymentReference: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ nullable: true, description: 'URL de paiement retournée par la passerelle' })
  paymentUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: '+221771234567', nullable: true })
  payerPhone: string | null;

  @Column('jsonb', { nullable: true })
  @ApiProperty({ description: 'Payload brut du webhook reçu', nullable: true })
  webhookPayload: Record<string, unknown> | null;

  @Column({ type: 'timestamptz', nullable: true })
  @ApiProperty({ nullable: true })
  paidAt: Date | null;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  // ─── Relation ─────────────────────────────────────────────────────────────────
  @OneToOne(() => Order, (order) => order.payment, { onDelete: 'CASCADE' })
  @JoinColumn()
  order: Order;
}
