import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Payment } from './entities/payment.entity';
import { Order } from '../orders/entities/order.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { InitiatePaymentDto, CinetPayWebhookDto, WaveWebhookDto, MoMoWebhookDto } from './dto/payment.dto';
import { PaymentStatus } from './enums/payment-status.enum';
import { PaymentProvider } from './enums/payment-provider.enum';
import { OrderStatus } from '../orders/enums/order-status.enum';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async initiatePayment(dto: InitiatePaymentDto): Promise<{ paymentUrl?: string; message: string; payment: Payment }> {
    const order = await this.orderRepo.findOne({
      where: { id: dto.orderId },
      relations: ['payment', 'user'],
    });
    if (!order) throw new NotFoundException(`Commande #${dto.orderId} introuvable`);
    if (order.payment?.status === PaymentStatus.SUCCESS) {
      throw new BadRequestException('Cette commande est déjà payée');
    }

    const reference = `PAY-${uuidv4().replace(/-/g, '').toUpperCase().slice(0, 16)}`;

    const payment = this.paymentRepo.create({
      order,
      provider: dto.provider,
      status: PaymentStatus.PENDING,
      amount: order.total,
      paymentReference: reference,
      payerPhone: dto.payerPhone ?? null,
    });

    const savedPayment = await this.paymentRepo.save(payment);

    // Dispatch to the correct provider
    switch (dto.provider) {
      case PaymentProvider.CINETPAY:
        return this.initiateCinetPay(savedPayment, order, reference);
      case PaymentProvider.WAVE:
        return this.initiateWave(savedPayment, order, reference);
      case PaymentProvider.MTN_MOMO:
        return this.initiateMoMo(savedPayment, order, dto.payerPhone);
      default:
        return { message: 'Paiement enregistré', payment: savedPayment };
    }
  }

  // ─── CinetPay ─────────────────────────────────────────────────────────────────

  private async initiateCinetPay(
    payment: Payment,
    order: Order,
    reference: string,
  ): Promise<{ paymentUrl: string; message: string; payment: Payment }> {
    const apiKey = this.configService.get<string>('CINETPAY_APIKEY');
    const siteId = this.configService.get<string>('CINETPAY_SITE_ID');
    const notifyUrl = this.configService.get<string>('CINETPAY_NOTIFY_URL');
    const appUrl = this.configService.get<string>('APP_URL');

    const payload = {
      apikey: apiKey,
      site_id: siteId,
      transaction_id: reference,
      amount: Math.round(order.total),
      currency: 'XOF',
      description: `Commande Djenebou Shop ${order.orderNumber}`,
      notify_url: notifyUrl,
      return_url: `${appUrl}/payment/success`,
      channels: 'ALL',
      metadata: order.id,
      customer_name: order.shippingAddress?.fullName ?? '',
      customer_phone_number: order.shippingAddress?.phone ?? '',
    };

    const response = await axios.post(
      'https://api-checkout.cinetpay.com/v2/payment',
      payload,
    );

    if (response.data?.code !== '201') {
      this.logger.error('CinetPay init failed', response.data);
      throw new BadRequestException('Impossible d\'initier le paiement CinetPay');
    }

    const paymentUrl: string = response.data.data.payment_url;
    payment.paymentUrl = paymentUrl;
    await this.paymentRepo.save(payment);

    return { paymentUrl, message: 'Redirection vers CinetPay', payment };
  }

  // ─── Wave ─────────────────────────────────────────────────────────────────────

  private async initiateWave(
    payment: Payment,
    order: Order,
    reference: string,
  ): Promise<{ paymentUrl: string; message: string; payment: Payment }> {
    const apiKey = this.configService.get<string>('WAVE_API_KEY');

    const response = await axios.post(
      'https://api.wave.com/v1/checkout/sessions',
      {
        amount: `${Math.round(order.total)}`,
        currency: 'XOF',
        client_reference: reference,
        success_url: `${this.configService.get('APP_URL')}/payment/success`,
        error_url: `${this.configService.get('APP_URL')}/payment/error`,
      },
      { headers: { Authorization: `Bearer ${apiKey}` } },
    );

    const paymentUrl: string = response.data.wave_launch_url;
    payment.paymentUrl = paymentUrl;
    await this.paymentRepo.save(payment);

    return { paymentUrl, message: 'Redirection vers Wave', payment };
  }

  // ─── MTN MoMo ─────────────────────────────────────────────────────────────────

  private async initiateMoMo(
    payment: Payment,
    order: Order,
    payerPhone?: string,
  ): Promise<{ message: string; payment: Payment }> {
    if (!payerPhone) {
      throw new BadRequestException('Le numéro de téléphone est requis pour MTN MoMo');
    }

    const subscriptionKey = this.configService.get<string>('MOMO_SUBSCRIPTION_KEY');
    const apiUser = this.configService.get<string>('MOMO_API_USER');
    const apiKey = this.configService.get<string>('MOMO_API_KEY');
    const environment = this.configService.get<string>('MOMO_ENVIRONMENT') ?? 'sandbox';
    const referenceId = uuidv4();

    const tokenResponse = await axios.post(
      `https://${environment}.momodeveloper.mtn.com/collection/token/`,
      {},
      {
        headers: {
          'Ocp-Apim-Subscription-Key': subscriptionKey,
        },
        auth: { username: apiUser as string, password: apiKey as string },
      },
    );

    const accessToken: string = tokenResponse.data.access_token;

    await axios.post(
      `https://${environment}.momodeveloper.mtn.com/collection/v1_0/requesttopay`,
      {
        amount: `${Math.round(order.total)}`,
        currency: 'XOF',
        externalId: payment.paymentReference,
        payer: { partyIdType: 'MSISDN', partyId: payerPhone.replace('+', '') },
        payerMessage: `Commande ${order.orderNumber}`,
        payeeNote: 'Djenebou Shop',
      },
      {
        headers: {
          'X-Reference-Id': referenceId,
          'X-Target-Environment': environment,
          'Ocp-Apim-Subscription-Key': subscriptionKey,
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    payment.transactionId = referenceId;
    payment.status = PaymentStatus.PROCESSING;
    await this.paymentRepo.save(payment);

    return { message: 'Demande de paiement MTN MoMo envoyée. Confirmez sur votre téléphone.', payment };
  }

  // ─── Webhooks ─────────────────────────────────────────────────────────────────

  async handleCinetPayWebhook(payload: CinetPayWebhookDto): Promise<{ received: boolean }> {
    this.logger.log(`CinetPay webhook received: ${payload.cpm_trans_id}`);

    const payment = await this.paymentRepo.findOne({
      where: { paymentReference: payload.cpm_trans_id },
      relations: ['order', 'order.user'],
    });

    if (!payment) {
      this.logger.warn(`Payment not found for ref: ${payload.cpm_trans_id}`);
      return { received: true }; // Return 200 to avoid webhook retries
    }

    payment.webhookPayload = payload as unknown as Record<string, unknown>;
    payment.transactionId = payload.cpm_trans_id;

    if (payload.cpm_result === '00') {
      payment.status = PaymentStatus.SUCCESS;
      payment.paidAt = new Date();
      payment.order.status = OrderStatus.CONFIRMED;
      await this.orderRepo.save(payment.order);

      // Send confirmation notification
      if (payment.order.user?.email) {
        await this.notificationsService.sendOrderConfirmation(
          payment.order.user.email,
          payment.order.orderNumber,
          payment.order.total,
        ).catch((e) => this.logger.error('Email notification failed', e));
      }
    } else {
      payment.status = PaymentStatus.FAILED;
    }

    await this.paymentRepo.save(payment);
    return { received: true };
  }

  async handleWaveWebhook(payload: WaveWebhookDto): Promise<{ received: boolean }> {
    this.logger.log(`Wave webhook received: ${payload.id}`);

    const payment = await this.paymentRepo.findOne({
      where: { paymentReference: payload.client_reference },
      relations: ['order'],
    });

    if (!payment) return { received: true };

    payment.webhookPayload = payload as unknown as Record<string, unknown>;
    payment.transactionId = payload.id;

    if (payload.status === 'succeeded') {
      payment.status = PaymentStatus.SUCCESS;
      payment.paidAt = new Date();
      payment.order.status = OrderStatus.CONFIRMED;
      await this.orderRepo.save(payment.order);
    } else if (payload.status === 'failed') {
      payment.status = PaymentStatus.FAILED;
    }

    await this.paymentRepo.save(payment);
    return { received: true };
  }

  async handleMoMoWebhook(payload: MoMoWebhookDto): Promise<{ received: boolean }> {
    this.logger.log(`MoMo webhook received: ${payload.referenceId}`);

    const payment = await this.paymentRepo.findOne({
      where: { transactionId: payload.referenceId },
      relations: ['order'],
    });

    if (!payment) return { received: true };

    payment.webhookPayload = payload as unknown as Record<string, unknown>;

    if (payload.status === 'SUCCESSFUL') {
      payment.status = PaymentStatus.SUCCESS;
      payment.paidAt = new Date();
      payment.order.status = OrderStatus.CONFIRMED;
      await this.orderRepo.save(payment.order);
    } else if (payload.status === 'FAILED') {
      payment.status = PaymentStatus.FAILED;
    }

    await this.paymentRepo.save(payment);
    return { received: true };
  }

  async findByOrder(orderId: string): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({
      where: { order: { id: orderId } },
    });
    if (!payment) throw new NotFoundException(`Paiement pour la commande #${orderId} introuvable`);
    return payment;
  }
}
