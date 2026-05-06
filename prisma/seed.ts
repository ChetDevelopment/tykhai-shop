import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Hash password for demo user
  const hashedPassword = await bcrypt.hash('Demo123!', 12);

  // Create default tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      name: 'Default Organization',
      slug: 'default',
      status: 'ACTIVE',
      plan: 'PRO',
      settings: {
        theme: 'light',
        timezone: 'UTC',
        features: {
          analytics: true,
          apiAccess: true,
          customBranding: true,
        },
      },
    },
  });

  console.log(`✅ Created tenant: ${tenant.name}`);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      emailVerified: new Date(),
      passwordHash: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      status: 'ACTIVE',
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created admin: ${admin.email}`);

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      emailVerified: new Date(),
      passwordHash: hashedPassword,
      firstName: 'Demo',
      lastName: 'User',
      role: 'USER',
      status: 'ACTIVE',
      tenantId: tenant.id,
    },
  });

  console.log(`✅ Created user: ${user.email}`);

  // Create demo products
  const products = await Promise.all([
    prisma.product.upsert({
      where: { id: 'prod_1' },
      update: {},
      create: {
        id: 'prod_1',
        name: 'Basic Plan',
        description: 'Perfect for individuals and small projects',
        price: 9.99,
        currency: 'USD',
        status: 'ACTIVE',
        tenantId: tenant.id,
        createdById: admin.id,
        metadata: {
          features: ['5 Projects', 'Basic Analytics', 'Email Support'],
          limits: { projects: 5, users: 1, storage: '1GB' },
        },
      },
    }),
    prisma.product.upsert({
      where: { id: 'prod_2' },
      update: {},
      create: {
        id: 'prod_2',
        name: 'Pro Plan',
        description: 'For growing teams and businesses',
        price: 29.99,
        currency: 'USD',
        status: 'ACTIVE',
        tenantId: tenant.id,
        createdById: admin.id,
        metadata: {
          features: ['Unlimited Projects', 'Advanced Analytics', 'Priority Support', 'API Access'],
          limits: { projects: -1, users: 10, storage: '10GB' },
        },
      },
    }),
    prisma.product.upsert({
      where: { id: 'prod_3' },
      update: {},
      create: {
        id: 'prod_3',
        name: 'Enterprise Plan',
        description: 'For large organizations with custom needs',
        price: 99.99,
        currency: 'USD',
        status: 'ACTIVE',
        tenantId: tenant.id,
        createdById: admin.id,
        metadata: {
          features: ['Everything in Pro', 'Custom Integrations', 'Dedicated Support', 'SLA'],
          limits: { projects: -1, users: -1, storage: '100GB' },
        },
      },
    }),
  ]);

  console.log(`✅ Created ${products.length} products`);

  // Create subscription for tenant
  const subscription = await prisma.subscription.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      status: 'ACTIVE',
      plan: 'PRO',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  console.log(`✅ Created subscription: ${subscription.plan}`);

  // Create API key for demo
  const apiKey = await prisma.apiKey.create({
    data: {
      name: 'Development Key',
      key: 'sk_dev_' + 'x'.repeat(32),
      prefix: 'sk_dev_',
      permissions: ['read', 'write'],
      tenantId: tenant.id,
      createdById: admin.id,
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  console.log(`✅ Created API key: ${apiKey.prefix}...`);

  // Create audit log entries
  await prisma.auditLog.createMany({
    data: [
      {
        action: 'TENANT_CREATED',
        entity: 'Tenant',
        entityId: tenant.id,
        newData: { name: tenant.name },
        tenantId: tenant.id,
      },
      {
        action: 'USER_CREATED',
        entity: 'User',
        entityId: admin.id,
        newData: { email: admin.email, role: admin.role },
        tenantId: tenant.id,
        userId: admin.id,
      },
    ],
  });

  console.log('✅ Created audit logs');

  console.log('\n🎉 Seeding completed successfully!');
  console.log('\n📧 Demo Credentials:');
  console.log('   Admin: admin@example.com / Demo123!');
  console.log('   User:  user@example.com / Demo123!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
