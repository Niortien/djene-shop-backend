import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums/user-role.enum';
import { Profile } from './profile.entity';
import { Order } from '../../orders/entities/order.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @Column({ unique: true })
  @ApiProperty({ example: 'client@example.com' })
  email: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  @ApiProperty({ example: '+221771234567', nullable: true })
  phone: string | null;

  @Column()
  @Exclude()
  password: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.CLIENT })
  @ApiProperty({ enum: UserRole, example: UserRole.CLIENT })
  role: UserRole;

  @Column({ default: true })
  @ApiProperty({ example: true })
  isActive: boolean;

  @Column({ default: false })
  @ApiProperty({ example: false })
  isEmailVerified: boolean;

  @Column({ type: 'varchar', nullable: true })
  @Exclude()
  otpCode: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  @Exclude()
  otpExpiresAt: Date | null;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  // ─── Relations ────────────────────────────────────────────────────────────────
  @OneToOne(() => Profile, (profile) => profile.user, {
    cascade: true,
    eager: true,
  })
  profile: Profile;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  // ─── Hooks ────────────────────────────────────────────────────────────────────
  @BeforeInsert()
  @BeforeUpdate()
  normalizeEmail() {
    if (this.email) {
      this.email = this.email.toLowerCase().trim();
    }
  }
}
