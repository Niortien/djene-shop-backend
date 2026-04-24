import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shipment, TrackingEvent } from './entities/shipment.entity';
import { Order } from '../orders/entities/order.entity';
import { CreateShipmentDto, UpdateShipmentStatusDto } from './dto/shipping.dto';
import { ShipmentStatus } from './enums/shipment-status.enum';
import { OrderStatus } from '../orders/enums/order-status.enum';

@Injectable()
export class ShippingService {
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepo: Repository<Shipment>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {}

  async createShipment(dto: CreateShipmentDto): Promise<Shipment> {
    const order = await this.orderRepo.findOne({ where: { id: dto.orderId } });
    if (!order) throw new NotFoundException(`Commande #${dto.orderId} introuvable`);

    const shipment = this.shipmentRepo.create({
      order,
      trackingNumber: dto.trackingNumber ?? null,
      carrier: dto.carrier ?? null,
      shippingFee: dto.shippingFee ?? order.shippingFee,
      destinationCity: order.shippingAddress?.city ?? null,
      destinationCountry: order.shippingAddress?.country ?? null,
      estimatedDeliveryDate: dto.estimatedDeliveryDate
        ? new Date(dto.estimatedDeliveryDate)
        : null,
      trackingHistory: [
        {
          status: ShipmentStatus.PENDING,
          description: 'Expédition créée, en attente de prise en charge',
          timestamp: new Date().toISOString(),
        },
      ],
    });

    return this.shipmentRepo.save(shipment);
  }

  async findByOrder(orderId: string): Promise<Shipment> {
    const shipment = await this.shipmentRepo.findOne({
      where: { order: { id: orderId } },
      relations: ['order'],
    });
    if (!shipment) throw new NotFoundException(`Expédition pour la commande #${orderId} introuvable`);
    return shipment;
  }

  async findByTrackingNumber(trackingNumber: string): Promise<Shipment> {
    const shipment = await this.shipmentRepo.findOne({
      where: { trackingNumber },
      relations: ['order'],
    });
    if (!shipment) throw new NotFoundException(`Numéro de suivi "${trackingNumber}" introuvable`);
    return shipment;
  }

  async updateStatus(
    shipmentId: string,
    dto: UpdateShipmentStatusDto,
  ): Promise<Shipment> {
    const shipment = await this.shipmentRepo.findOne({
      where: { id: shipmentId },
      relations: ['order'],
    });
    if (!shipment) throw new NotFoundException(`Expédition #${shipmentId} introuvable`);

    const event: TrackingEvent = {
      status: dto.status,
      description: dto.description,
      location: dto.location,
      timestamp: new Date().toISOString(),
    };

    shipment.status = dto.status;
    shipment.trackingHistory = [...(shipment.trackingHistory ?? []), event];

    if (dto.status === ShipmentStatus.DELIVERED) {
      shipment.deliveredAt = new Date();
      shipment.order.status = OrderStatus.DELIVERED;
      await this.orderRepo.save(shipment.order);
    } else if (dto.status === ShipmentStatus.IN_TRANSIT) {
      shipment.order.status = OrderStatus.SHIPPED;
      await this.orderRepo.save(shipment.order);
    }

    return this.shipmentRepo.save(shipment);
  }

  /**
   * Calculate shipping fee based on destination and order subtotal.
   */
  calculateShippingFee(city: string, subtotal: number): { fee: number; estimatedDays: number } {
    // Free shipping for orders above 50,000 FCFA
    if (subtotal >= 50000) return { fee: 0, estimatedDays: 2 };

    const cityLower = city.toLowerCase();

    // Dakar metropolitan area
    if (['dakar', 'pikine', 'guédiawaye', 'rufisque', 'bargny'].some((c) => cityLower.includes(c))) {
      return { fee: 1500, estimatedDays: 1 };
    }

    // Other major cities in Senegal
    const regionCities = ['thiès', 'mbour', 'kaolack', 'ziguinchor', 'saint-louis', 'touba'];
    if (regionCities.some((c) => cityLower.includes(c))) {
      return { fee: 2500, estimatedDays: 2 };
    }

    // Remote areas / other countries
    return { fee: 4000, estimatedDays: 4 };
  }
}
