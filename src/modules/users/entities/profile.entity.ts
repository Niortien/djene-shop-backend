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
import { User } from './user.entity';

@Entity('profiles')
export class Profile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Djenebou', nullable: true })
  firstName: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Diallo', nullable: true })
  lastName: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'https://res.cloudinary.com/...', nullable: true })
  avatarUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Dakar, Sénégal', nullable: true })
  address: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Dakar', nullable: true })
  city: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiProperty({ example: 'Sénégal', nullable: true })
  country: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // ─── Relation ─────────────────────────────────────────────────────────────────
  @OneToOne(() => User, (user) => user.profile)
  @JoinColumn()
  user: User;
}
