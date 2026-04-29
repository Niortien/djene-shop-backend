import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import { CreateOrderDto, AddToCartDto, UpdateOrderStatusDto } from './dto/orders.dto';
import { OrderStatus } from './enums/order-status.enum';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  // ─── Cart ─────────────────────────────────────────────────────────────────────

  async getOrCreateCart(user: User): Promise<Cart> {
    let cart = await this.cartRepo.findOne({
      where: { user: { id: user.id } },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      cart = this.cartRepo.create({ user });
      cart = await this.cartRepo.save(cart);
    }

    return cart;
  }

  async addToCart(user: User, dto: AddToCartDto): Promise<Cart> {
    const cart = await this.getOrCreateCart(user);

    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException(`Produit #${dto.productId} introuvable`);
    if (!product.isActive) throw new BadRequestException('Ce produit n\'est plus disponible');
    if (product.stock < dto.quantity)
      throw new BadRequestException(`Stock insuffisant (disponible: ${product.stock})`);

    // Check if same product + size + color already in cart
    const existingItem = cart.items?.find(
      (item) =>
        item.product.id === dto.productId &&
        item.selectedSize === (dto.selectedSize ?? null) &&
        item.selectedColor === (dto.selectedColor ?? null),
    );

    if (existingItem) {
      existingItem.quantity += dto.quantity;
      await this.cartItemRepo.save(existingItem);
    } else {
      const cartItem = this.cartItemRepo.create({
        cart,
        product,
        quantity: dto.quantity,
        selectedSize: dto.selectedSize ?? null,
        selectedColor: dto.selectedColor ?? null,
      });
      await this.cartItemRepo.save(cartItem);
    }

    return this.getOrCreateCart(user);
  }

  async removeFromCart(user: User, cartItemId: string): Promise<Cart> {
    const cart = await this.getOrCreateCart(user);
    const item = cart.items?.find((i) => i.id === cartItemId);
    if (!item) throw new NotFoundException('Article introuvable dans le panier');

    await this.cartItemRepo.remove(item);
    return this.getOrCreateCart(user);
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.cartRepo.findOne({
      where: { user: { id: userId } },
      relations: ['items'],
    });
    if (cart?.items?.length) {
      await this.cartItemRepo.remove(cart.items);
    }
  }

  // ─── Orders ───────────────────────────────────────────────────────────────────

  async createFromCart(user: User, dto: CreateOrderDto): Promise<Order> {
    const cart = await this.getOrCreateCart(user);

    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException('Le panier est vide');
    }

    // Validate stock for all items
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `Stock insuffisant pour "${item.product.name}" (disponible: ${item.product.stock})`,
        );
      }
    }

    const subtotal = cart.items.reduce(
      (sum, item) =>
        sum + (item.product.salePrice ?? item.product.price) * item.quantity,
      0,
    );

    const shippingFee = this.calculateShippingFee(subtotal);
    const total = subtotal + shippingFee;
    const orderNumber = this.generateOrderNumber();

    const order = this.orderRepo.create({
      orderNumber,
      user,
      status: OrderStatus.PENDING,
      subtotal,
      shippingFee,
      discount: 0,
      total,
      shippingAddress: dto.shippingAddress ?? null,
      notes: dto.notes ?? null,
      estimatedDeliveryDate: dto.estimatedDeliveryDate ? new Date(dto.estimatedDeliveryDate) : null,
      deliveredAt: null,
    });

    const savedOrder = await this.orderRepo.save(order);

    // Create order items + decrement stock
    const orderItems = await Promise.all(
      cart.items.map(async (cartItem) => {
        const unitPrice = cartItem.product.salePrice ?? cartItem.product.price;
        const orderItem = this.orderItemRepo.create({
          order: savedOrder,
          product: cartItem.product,
          quantity: cartItem.quantity,
          unitPrice,
          totalPrice: unitPrice * cartItem.quantity,
          selectedSize: cartItem.selectedSize,
          selectedColor: cartItem.selectedColor,
        });

        // Decrement stock
        await this.productRepo.decrement(
          { id: cartItem.product.id },
          'stock',
          cartItem.quantity,
        );

        return this.orderItemRepo.save(orderItem);
      }),
    );

    savedOrder.items = orderItems;

    // Clear cart after order creation
    await this.clearCart(user.id);

    return savedOrder;
  }

  async findUserOrders(userId: string): Promise<Order[]> {
    return this.orderRepo.find({
      where: { user: { id: userId } },
      relations: ['items', 'items.product', 'payment'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId?: string): Promise<Order> {
    const where: Record<string, unknown> = { id };
    if (userId) where['user'] = { id: userId };

    const order = await this.orderRepo.findOne({
      where,
      relations: ['items', 'items.product', 'payment', 'user'],
    });

    if (!order) throw new NotFoundException(`Commande #${id} introuvable`);
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<Order> {
    const order = await this.findOne(id);
    order.status = dto.status as OrderStatus;
    return this.orderRepo.save(order);
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepo.find({
      relations: ['items', 'payment', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  private calculateShippingFee(subtotal: number): number {
    if (subtotal >= 50000) return 0;      // Free shipping above 50,000 FCFA
    if (subtotal >= 20000) return 1500;   // 1,500 FCFA
    return 2000;                           // 2,000 FCFA
  }

  private generateOrderNumber(): string {
    const date = new Date();
    const yyyymmdd = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(1000 + Math.random() * 9000);
    return `ORD-${yyyymmdd}-${random}`;
  }
}
