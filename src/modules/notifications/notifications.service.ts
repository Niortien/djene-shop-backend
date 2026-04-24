import { Injectable } from '@nestjs/common';
import { EmailProvider } from './providers/email.provider';
import { SmsProvider } from './providers/sms.provider';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly emailProvider: EmailProvider,
    private readonly smsProvider: SmsProvider,
  ) {}

  // ─── SMS ──────────────────────────────────────────────────────────────────────

  async sendSms(to: string, message: string): Promise<void> {
    return this.smsProvider.sendSms(to, message);
  }

  // ─── Email templates ──────────────────────────────────────────────────────────

  async sendOrderConfirmation(
    email: string,
    orderNumber: string,
    total: number,
  ): Promise<void> {
    const formattedTotal = new Intl.NumberFormat('fr-SN', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(total);

    await this.emailProvider.sendMail({
      to: email,
      subject: `✅ Commande confirmée — ${orderNumber}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8" /><title>Confirmation de commande</title></head>
        <body style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; padding: 30px;">
            <h1 style="color: #1a1a1a; font-size: 24px;">🛍️ Djenebou Shop</h1>
            <h2 style="color: #333;">Votre commande est confirmée !</h2>
            <p>Bonjour,</p>
            <p>Votre commande <strong>${orderNumber}</strong> a été confirmée avec succès.</p>
            <div style="background: #f0f0f0; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0; font-size: 18px;">
                <strong>Montant total payé :</strong> ${formattedTotal}
              </p>
            </div>
            <p>Vous recevrez un SMS dès que votre colis sera expédié.</p>
            <p>Merci pour votre confiance !</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="color: #888; font-size: 12px;">
              © ${new Date().getFullYear()} Djenebou Shop. Tous droits réservés.
            </p>
          </div>
        </body>
        </html>
      `,
    });
  }

  async sendWelcomeEmail(email: string, firstName?: string): Promise<void> {
    await this.emailProvider.sendMail({
      to: email,
      subject: '🎉 Bienvenue sur Djenebou Shop !',
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto;">
            <h1>Bienvenue${firstName ? ` ${firstName}` : ''} ! 🛍️</h1>
            <p>Votre compte Djenebou Shop a été créé avec succès.</p>
            <p>Découvrez notre collection de streetwear exclusif.</p>
            <a href="${process.env.APP_URL ?? 'https://djenebou.shop'}"
               style="background: #1a1a1a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; margin-top: 10px;">
              Commencer mes achats
            </a>
          </div>
        </body>
        </html>
      `,
    });
  }

  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    const resetUrl = `${process.env.APP_URL ?? 'https://djenebou.shop'}/reset-password?token=${resetToken}`;

    await this.emailProvider.sendMail({
      to: email,
      subject: '🔐 Réinitialisation de votre mot de passe',
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto;">
            <h2>Réinitialisation de mot de passe</h2>
            <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
            <p>Ce lien est valable pendant <strong>1 heure</strong>.</p>
            <a href="${resetUrl}"
               style="background: #1a1a1a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; margin-top: 10px;">
              Réinitialiser mon mot de passe
            </a>
            <p style="color: #888; font-size: 12px; margin-top: 20px;">
              Si vous n'avez pas fait cette demande, ignorez cet email.
            </p>
          </div>
        </body>
        </html>
      `,
    });
  }

  async sendShippingNotification(
    email: string,
    orderNumber: string,
    trackingNumber: string,
    carrier: string,
  ): Promise<void> {
    await this.emailProvider.sendMail({
      to: email,
      subject: `🚚 Votre commande ${orderNumber} est en route !`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto;">
            <h2>Votre commande est expédiée 📦</h2>
            <p>Bonne nouvelle ! La commande <strong>${orderNumber}</strong> est en cours de livraison.</p>
            <div style="background: #f0f0f0; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p><strong>Transporteur :</strong> ${carrier}</p>
              <p><strong>Numéro de suivi :</strong> ${trackingNumber}</p>
            </div>
            <p>Suivez votre colis en temps réel sur notre site.</p>
          </div>
        </body>
        </html>
      `,
    });
  }
}
