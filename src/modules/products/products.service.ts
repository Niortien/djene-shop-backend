import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { Category } from './entities/category.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { FilterProductDto } from './dto/filter-product.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // ─── Products ─────────────────────────────────────────────────────────────────

  async create(dto: CreateProductDto): Promise<Product> {
    let category: Category | null = null;
    if (dto.categoryId) {
      category = await this.categoryRepo.findOne({ where: { id: dto.categoryId } });
      if (!category) throw new NotFoundException(`Catégorie #${dto.categoryId} introuvable`);
    }

    const product = this.productRepo.create({
      name: dto.name,
      description: dto.description ?? null,
      price: dto.price,
      salePrice: dto.salePrice ?? null,
      stock: dto.stock,
      sizes: dto.sizes ?? null,
      colors: dto.colors ?? null,
      sku: dto.sku ?? null,
      isFeatured: dto.isFeatured ?? false,
      category,
    });

    return this.productRepo.save(product);
  }

  /**
   * Find all products with advanced filters, sorting and pagination.
   */
  async findAll(filter: FilterProductDto): Promise<PaginatedResult<Product>> {
    const {
      search,
      categoryId,
      minPrice,
      maxPrice,
      inStock,
      isFeatured,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      page = 1,
      limit = 12,
    } = filter;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.isActive = :isActive', { isActive: true });

    if (search) {
      qb.andWhere(
        '(LOWER(product.name) LIKE :search OR LOWER(product.description) LIKE :search)',
        { search: `%${search.toLowerCase()}%` },
      );
    }

    if (categoryId) {
      qb.andWhere('category.id = :categoryId', { categoryId });
    }

    if (minPrice !== undefined) {
      qb.andWhere('product.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    if (inStock === true) {
      qb.andWhere('product.stock > 0');
    }

    if (isFeatured === true) {
      qb.andWhere('product.isFeatured = true');
    }

    const validSortFields: Record<string, string> = {
      price: 'product.price',
      createdAt: 'product.createdAt',
      viewCount: 'product.viewCount',
      name: 'product.name',
    };

    const orderField = validSortFields[sortBy] ?? 'product.createdAt';
    qb.orderBy(orderField, sortOrder);

    const skip = (page - 1) * limit;
    qb.skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['category', 'images', 'promotions'],
    });
    if (!product) throw new NotFoundException(`Produit #${id} introuvable`);

    // Increment view count asynchronously
    this.productRepo.increment({ id }, 'viewCount', 1).catch(() => undefined);

    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);

    if (dto.categoryId) {
      const category = await this.categoryRepo.findOne({ where: { id: dto.categoryId } });
      if (!category) throw new NotFoundException(`Catégorie #${dto.categoryId} introuvable`);
      product.category = category;
    }

    Object.assign(product, {
      name: dto.name ?? product.name,
      description: dto.description ?? product.description,
      price: dto.price ?? product.price,
      salePrice: dto.salePrice ?? product.salePrice,
      stock: dto.stock ?? product.stock,
      sizes: dto.sizes ?? product.sizes,
      colors: dto.colors ?? product.colors,
      sku: dto.sku ?? product.sku,
      isFeatured: dto.isFeatured ?? product.isFeatured,
      isActive: dto.isActive ?? product.isActive,
    });

    return this.productRepo.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    // Soft-delete: just mark as inactive rather than removing from DB
    product.isActive = false;
    await this.productRepo.save(product);
  }

  async uploadImage(
    productId: string,
    file: Express.Multer.File,
    isPrimary = false,
  ): Promise<Product> {
    const product = await this.findOne(productId);
    const uploaded = await this.cloudinaryService.uploadImage(file, 'products');

    const image = {
      url: uploaded.secure_url,
      cloudinaryPublicId: uploaded.public_id,
      altText: product.name,
      isPrimary,
    };

    product.images = [...(product.images ?? []), image as any];
    return this.productRepo.save(product);
  }

  // ─── Categories ───────────────────────────────────────────────────────────────

  async createCategory(name: string, description?: string): Promise<Category> {
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const exists = await this.categoryRepo.findOne({ where: { slug } });
    if (exists) throw new ConflictException(`La catégorie "${name}" existe déjà`);

    const category = this.categoryRepo.create({ name, slug, description: description ?? null });
    return this.categoryRepo.save(category);
  }

  async findAllCategories(): Promise<Category[]> {
    return this.categoryRepo.find({ where: { isActive: true } });
  }
}
