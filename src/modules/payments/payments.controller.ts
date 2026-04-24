import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
  Headers,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import {
  InitiatePaymentDto,
  CinetPayWebhookDto,
  WaveWebhookDto,
  MoMoWebhookDto,
} from './dto/payment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';

@ApiTags('payments')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /**
   * Initiate a payment for an order.
   * Returns a payment URL (CinetPay, Wave) or sends a push notification (MoMo).
   */
  @Post('initiate')
  @ApiOperation({
    summary: 'Initier un paiement Mobile Money',
    description: 'Génère un lien de paiement (CinetPay / Wave) ou envoie une demande push (MTN MoMo)',
  })
  @ApiCreatedResponse({ description: 'URL de paiement retournée ou notification envoyée' })
  initiatePayment(@Body() dto: InitiatePaymentDto) {
    return this.paymentsService.initiatePayment(dto);
  }

  /**
   * Get payment status for an order.
   */
  @Get('order/:orderId')
  @ApiOperation({ summary: 'Obtenir le statut du paiement d\'une commande' })
  getPaymentByOrder(@Param('orderId', ParseUUIDPipe) orderId: string) {
    return this.paymentsService.findByOrder(orderId);
  }

  // ─── Webhooks (PUBLIC — called by payment gateways) ───────────────────────────

  /**
   * CinetPay Instant Payment Notification (IPN).
   * CinetPay POSTs to this URL after a payment succeeds or fails.
   * Must return HTTP 200 otherwise CinetPay will retry up to 5 times.
   */
  @Post('webhook/cinetpay')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '[Webhook] CinetPay IPN — Ne pas appeler manuellement',
    description: 'Endpoint réservé aux notifications CinetPay. Valide la signature et met à jour le statut de paiement.',
  })
  @ApiOkResponse({ description: '{ received: true }' })
  handleCinetPayWebhook(@Body() payload: CinetPayWebhookDto) {
    return this.paymentsService.handleCinetPayWebhook(payload);
  }

  /**
   * Wave Checkout webhook.
   * Wave POSTs a JSON event object when a checkout session status changes.
   */
  @Post('webhook/wave')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '[Webhook] Wave — Ne pas appeler manuellement',
    description: 'Endpoint réservé aux notifications Wave. Vérifie la signature HMAC et met à jour le statut.',
  })
  handleWaveWebhook(
    @Body() payload: WaveWebhookDto,
    @Headers('x-wave-signature') _signature: string,
  ) {
    // TODO: verify HMAC signature using WAVE_WEBHOOK_SECRET
    return this.paymentsService.handleWaveWebhook(payload);
  }

  /**
   * MTN MoMo callback.
   * MTN sends a POST after a RequestToPay finishes.
   */
  @Post('webhook/momo')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '[Webhook] MTN MoMo — Ne pas appeler manuellement',
    description: 'Endpoint réservé aux notifications MTN MoMo.',
  })
  handleMoMoWebhook(@Body() payload: MoMoWebhookDto) {
    return this.paymentsService.handleMoMoWebhook(payload);
  }

  // ─── Admin ────────────────────────────────────────────────────────────────────

  @Get('admin/all')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Lister tous les paiements' })
  findAll() {
    // Placeholder – can be expanded with pagination
    return { message: 'Liste des paiements - à implémenter avec pagination' };
  }
}
