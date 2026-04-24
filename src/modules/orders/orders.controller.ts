import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto, AddToCartDto, UpdateOrderStatusDto } from './dto/orders.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../../common/enums/user-role.enum';

@ApiTags('orders')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // ─── Cart ─────────────────────────────────────────────────────────────────────

  @Get('cart')
  @ApiOperation({ summary: 'Obtenir le panier de l\'utilisateur connecté' })
  getCart(@CurrentUser() user: User) {
    return this.ordersService.getOrCreateCart(user);
  }

  @Post('cart/items')
  @ApiOperation({ summary: 'Ajouter un article au panier' })
  addToCart(@CurrentUser() user: User, @Body() dto: AddToCartDto) {
    return this.ordersService.addToCart(user, dto);
  }

  @Delete('cart/items/:itemId')
  @ApiOperation({ summary: 'Retirer un article du panier' })
  removeFromCart(
    @CurrentUser() user: User,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.ordersService.removeFromCart(user, itemId);
  }

  // ─── Orders ───────────────────────────────────────────────────────────────────

  @Post()
  @ApiOperation({ summary: 'Passer une commande depuis le panier' })
  createOrder(@CurrentUser() user: User, @Body() dto: CreateOrderDto) {
    return this.ordersService.createFromCart(user, dto);
  }

  @Get('my-orders')
  @ApiOperation({ summary: 'Lister ses propres commandes' })
  getMyOrders(@CurrentUser() user: User) {
    return this.ordersService.findUserOrders(user.id);
  }

  @Get('my-orders/:id')
  @ApiOperation({ summary: 'Détail d\'une commande' })
  getMyOrder(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.ordersService.findOne(id, user.id);
  }

  // ─── Admin ────────────────────────────────────────────────────────────────────

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Lister toutes les commandes' })
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Détail d\'une commande' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '[Admin] Mettre à jour le statut d\'une commande' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto);
  }
}
