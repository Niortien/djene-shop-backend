import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ShippingService } from './shipping.service';
import { CreateShipmentDto, UpdateShipmentStatusDto } from './dto/shipping.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '../../common/enums/user-role.enum';

@ApiTags('shipping')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('shipping')
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Créer une expédition pour une commande' })
  createShipment(@Body() dto: CreateShipmentDto) {
    return this.shippingService.createShipment(dto);
  }

  @Get('track/:trackingNumber')
  @Public()
  @ApiOperation({ summary: 'Suivre une expédition par numéro de suivi (public)' })
  trackShipment(@Param('trackingNumber') trackingNumber: string) {
    return this.shippingService.findByTrackingNumber(trackingNumber);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Obtenir l\'expédition d\'une commande' })
  getByOrder(@Param('orderId', ParseUUIDPipe) orderId: string) {
    return this.shippingService.findByOrder(orderId);
  }

  @Get('calculate-fee')
  @Public()
  @ApiOperation({ summary: 'Calculer les frais de livraison selon la ville et le sous-total' })
  @ApiQuery({ name: 'city', required: true, example: 'Dakar' })
  @ApiQuery({ name: 'subtotal', required: true, example: 25000, type: Number })
  calculateFee(
    @Query('city') city: string,
    @Query('subtotal') subtotal: string,
  ) {
    return this.shippingService.calculateShippingFee(city, parseFloat(subtotal));
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Mettre à jour le statut d\'une expédition' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateShipmentStatusDto,
  ) {
    return this.shippingService.updateStatus(id, dto);
  }
}
