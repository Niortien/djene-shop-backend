import 'reflect-metadata';
import * as argon2 from 'argon2';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

import { User } from '../modules/users/entities/user.entity';
import { Profile } from '../modules/users/entities/profile.entity';
import { Category } from '../modules/products/entities/category.entity';
import { Product } from '../modules/products/entities/product.entity';
import { ProductImage } from '../modules/products/entities/product-image.entity';
import { Promotion } from '../modules/products/entities/promotion.entity';
import { Order } from '../modules/orders/entities/order.entity';
import { OrderItem } from '../modules/orders/entities/order-item.entity';
import { Cart } from '../modules/orders/entities/cart.entity';
import { CartItem } from '../modules/orders/entities/cart-item.entity';
import { Payment } from '../modules/payments/entities/payment.entity';
import { Shipment } from '../modules/shipping/entities/shipment.entity';
import { UserRole } from '../common/enums/user-role.enum';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'password',
  database: process.env.DB_DATABASE ?? 'djene_shop',
  entities: [
    User,
    Profile,
    Category,
    Product,
    ProductImage,
    Promotion,
    Order,
    OrderItem,
    Cart,
    CartItem,
    Payment,
    Shipment,
  ],
  synchronize: false,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false,
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: 'Joggings', description: 'Joggings et survêtements streetwear' },
  { name: 'T-Shirts', description: 'T-shirts et hauts casual' },
  { name: 'Hoodies', description: 'Sweats à capuche et pulls' },
  { name: 'Sneakers', description: 'Baskets et chaussures de sport' },
  { name: 'Accessoires', description: 'Casquettes, sacs, ceintures et bijoux' },
];

const PRODUCTS: Array<{
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  stock: number;
  isFeatured: boolean;
  sizes?: string[];
  colors?: string[];
  sku: string;
  categoryName: string;
  imageUrl: string;
}> = [
  {
    name: 'Jogging Premium Streetwear',
    description: 'Jogging de qualité premium coupe slim, parfait pour le quotidien et le sport.',
    price: 25000,
    salePrice: 20000,
    stock: 48,
    isFeatured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Noir', 'Gris', 'Navy'],
    sku: 'JOG-PREM-001',
    categoryName: 'Joggings',
    imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600',
  },
  {
    name: 'Jogging Cargo Oversize',
    description: 'Jogging cargo style oversize avec poches latérales zippées.',
    price: 28000,
    stock: 30,
    isFeatured: false,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Beige', 'Kaki', 'Noir'],
    sku: 'JOG-CARG-002',
    categoryName: 'Joggings',
    imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4a73b4?w=600',
  },
  {
    name: 'T-Shirt Oversized Logo',
    description: "T-shirt oversize 100% coton avec logo brodé sur la poitrine.",
    price: 8500,
    salePrice: 6500,
    stock: 120,
    isFeatured: true,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Blanc', 'Noir', 'Beige', 'Rouge'],
    sku: 'TSH-OVER-001',
    categoryName: 'T-Shirts',
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
  },
  {
    name: 'T-Shirt Graphic Print',
    description: 'T-shirt avec impression graphique full-back, coupe regular.',
    price: 9500,
    stock: 80,
    isFeatured: false,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Noir', 'Blanc'],
    sku: 'TSH-GRPH-002',
    categoryName: 'T-Shirts',
    imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600',
  },
  {
    name: 'Hoodie Essential',
    description: 'Sweat à capuche molleton épais, coupe oversize confortable.',
    price: 22000,
    salePrice: 18000,
    stock: 55,
    isFeatured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Noir', 'Gris chiné', 'Blanc cassé'],
    sku: 'HOO-ESS-001',
    categoryName: 'Hoodies',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
  },
  {
    name: 'Hoodie Zip Premium',
    description: 'Sweat zippé premium avec intérieur polaire doux.',
    price: 26000,
    stock: 40,
    isFeatured: false,
    sizes: ['M', 'L', 'XL'],
    colors: ['Navy', 'Bordeaux', 'Noir'],
    sku: 'HOO-ZIP-002',
    categoryName: 'Hoodies',
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600',
  },
  {
    name: 'Sneakers Runner Pro',
    description: 'Chaussures de running légères avec semelle amortissante.',
    price: 45000,
    salePrice: 38000,
    stock: 25,
    isFeatured: true,
    sizes: ['39', '40', '41', '42', '43', '44', '45'],
    colors: ['Blanc/Rouge', 'Noir/Blanc', 'Gris/Bleu'],
    sku: 'SNK-RUN-001',
    categoryName: 'Sneakers',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
  },
  {
    name: 'Sneakers Lifestyle Classic',
    description: 'Baskets lifestyle au style rétro, confortables au quotidien.',
    price: 35000,
    stock: 60,
    isFeatured: false,
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    colors: ['Blanc', 'Noir', 'Crème'],
    sku: 'SNK-CLS-002',
    categoryName: 'Sneakers',
    imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600',
  },
  {
    name: 'Casquette Snapback Brodée',
    description: 'Casquette snapback avec broderie sur le devant, réglable.',
    price: 6500,
    stock: 200,
    isFeatured: false,
    colors: ['Noir', 'Blanc', 'Gris', 'Navy'],
    sku: 'ACC-CAP-001',
    categoryName: 'Accessoires',
    imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600',
  },
  {
    name: 'Sac à dos Urban',
    description: 'Sac à dos urbain imperméable 20L avec poche laptop.',
    price: 18000,
    salePrice: 15000,
    stock: 35,
    isFeatured: true,
    colors: ['Noir', 'Kaki'],
    sku: 'ACC-BAG-002',
    categoryName: 'Accessoires',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',
  },
];

const USERS: Array<{
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
  isEmailVerified: boolean;
  firstName: string;
  lastName: string;
  city: string;
  country: string;
}> = [
  {
    email: 'admin@djene-shop.com',
    phone: '+221771000001',
    password: 'Admin@2026!',
    role: UserRole.ADMIN,
    isEmailVerified: true,
    firstName: 'Admin',
    lastName: 'Djene',
    city: 'Dakar',
    country: 'Sénégal',
  },
  {
    email: 'vendeur@djene-shop.com',
    phone: '+221771000002',
    password: 'Seller@2026!',
    role: UserRole.SELLER,
    isEmailVerified: true,
    firstName: 'Fatou',
    lastName: 'Diallo',
    city: 'Dakar',
    country: 'Sénégal',
  },
  {
    email: 'client@djene-shop.com',
    phone: '+221771000003',
    password: 'Client@2026!',
    role: UserRole.CLIENT,
    isEmailVerified: true,
    firstName: 'Mamadou',
    lastName: 'Coulibaly',
    city: 'Abidjan',
    country: "Côte d'Ivoire",
  },
];

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  await AppDataSource.initialize();
  console.log('✅ Connexion à la base de données établie');

  const userRepo = AppDataSource.getRepository(User);
  const profileRepo = AppDataSource.getRepository(Profile);
  const categoryRepo = AppDataSource.getRepository(Category);
  const productRepo = AppDataSource.getRepository(Product);
  const imageRepo = AppDataSource.getRepository(ProductImage);

  // ── Categories ──────────────────────────────────────────────────────────────
  console.log('\n📂 Création des catégories...');
  const categoryMap = new Map<string, Category>();

  for (const cat of CATEGORIES) {
    const existing = await categoryRepo.findOne({ where: { slug: slug(cat.name) } });
    if (existing) {
      console.log(`  ⏩ Catégorie déjà existante : ${cat.name}`);
      categoryMap.set(cat.name, existing);
      continue;
    }
    const saved = await categoryRepo.save(
      categoryRepo.create({
        name: cat.name,
        slug: slug(cat.name),
        description: cat.description,
        isActive: true,
      }),
    );
    categoryMap.set(cat.name, saved);
    console.log(`  ✔ ${cat.name}`);
  }

  // ── Products ────────────────────────────────────────────────────────────────
  console.log('\n🛍  Création des produits...');

  for (const p of PRODUCTS) {
    const existing = await productRepo.findOne({ where: { sku: p.sku } });
    if (existing) {
      console.log(`  ⏩ Produit déjà existant : ${p.name}`);
      continue;
    }

    const category = categoryMap.get(p.categoryName) ?? null;
    const product = await productRepo.save(
      productRepo.create({
        name: p.name,
        description: p.description,
        price: p.price,
        salePrice: p.salePrice ?? null,
        stock: p.stock,
        isFeatured: p.isFeatured,
        isActive: true,
        sizes: p.sizes ?? null,
        colors: p.colors ?? null,
        sku: p.sku,
        category,
      }),
    );

    await imageRepo.save(
      imageRepo.create({
        url: p.imageUrl,
        altText: p.name,
        isPrimary: true,
        product,
      }),
    );

    console.log(`  ✔ ${p.name}`);
  }

  // ── Users ───────────────────────────────────────────────────────────────────
  console.log('\n👤 Création des utilisateurs...');

  for (const u of USERS) {
    const existing = await userRepo.findOne({ where: { email: u.email } });
    if (existing) {
      console.log(`  ⏩ Utilisateur déjà existant : ${u.email}`);
      continue;
    }

    const hashedPassword = await argon2.hash(u.password);

    const profile = profileRepo.create({
      firstName: u.firstName,
      lastName: u.lastName,
      city: u.city,
      country: u.country,
    });

    const user = userRepo.create({
      email: u.email,
      phone: u.phone ?? null,
      password: hashedPassword,
      role: u.role,
      isActive: true,
      isEmailVerified: u.isEmailVerified,
      profile,
    });

    await userRepo.save(user);
    console.log(`  ✔ ${u.role.toUpperCase()} — ${u.email} (mot de passe: ${u.password})`);
  }

  console.log('\n🎉 Seed terminé avec succès !');
  await AppDataSource.destroy();
}

main().catch((err) => {
  console.error('❌ Erreur lors du seed :', err);
  process.exit(1);
});
