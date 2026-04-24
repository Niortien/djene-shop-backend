import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class SmsProvider {
  private readonly logger = new Logger(SmsProvider.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Send an SMS via Africa's Talking API.
   */
  async sendSms(to: string, message: string): Promise<void> {
    const apiKey = this.configService.get<string>('AT_API_KEY');
    const username = this.configService.get<string>('AT_USERNAME') ?? 'sandbox';
    const senderId = this.configService.get<string>('AT_SENDER_ID');

    const isSandbox = username === 'sandbox';
    const url = isSandbox
      ? 'https://api.sandbox.africastalking.com/version1/messaging'
      : 'https://api.africastalking.com/version1/messaging';

    try {
      const params = new URLSearchParams({
        username,
        to,
        message,
        ...(senderId ? { from: senderId } : {}),
      });

      await axios.post(url, params.toString(), {
        headers: {
          apiKey: apiKey as string,
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
      });

      this.logger.log(`SMS sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send SMS to ${to}`, error);
      throw error;
    }
  }
}
