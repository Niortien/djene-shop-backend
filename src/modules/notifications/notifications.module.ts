import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { EmailProvider } from './providers/email.provider';
import { SmsProvider } from './providers/sms.provider';

@Module({
  providers: [NotificationsService, EmailProvider, SmsProvider],
  exports: [NotificationsService],
})
export class NotificationsModule {}
