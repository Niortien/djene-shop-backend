import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsMobilePhone,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentProvider } from '../enums/payment-provider.enum';

export class InitiatePaymentDto {
  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({ description: 'UUID de la commande à payer' })
  orderId: string;

  @IsEnum(PaymentProvider)
  @ApiProperty({ enum: PaymentProvider, example: PaymentProvider.CINETPAY })
  provider: PaymentProvider;

  @IsOptional()
  @IsMobilePhone(undefined, {})
  @ApiPropertyOptional({ example: '+221771234567', description: 'Numéro Mobile Money' })
  payerPhone?: string;
}

// ─── CinetPay Webhook ─────────────────────────────────────────────────────────

export class CinetPayWebhookDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'CP20240424ABC123' })
  cpm_trans_id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '00' })
  cpm_result: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  cpm_site_id: string;

  @IsString()
  @ApiProperty()
  cpm_amount: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  cpm_currency?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  cpm_custom?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  signature?: string;
}

// ─── Wave Webhook ─────────────────────────────────────────────────────────────

export class WaveWebhookDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  id: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'succeeded' })
  status: string;

  @IsString()
  @ApiProperty()
  amount: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  client_reference?: string;
}

// ─── MTN MoMo Webhook ─────────────────────────────────────────────────────────

export class MoMoWebhookDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  referenceId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'SUCCESSFUL' })
  status: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  externalId?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  financialTransactionId?: string;
}
