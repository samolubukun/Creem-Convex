/**
 * Seed demo products directly into Convex database
 * This bypasses CREEM API and creates mock products for demo purposes
 * Run with: node scripts/seedMockProducts.js
 */

const { ConvexHttpClient } = require("convex/browser");

const CONVEX_URL = "https://capable-alligator-79.convex.cloud";
const client = new ConvexHttpClient(CONVEX_URL);

async function seedProducts() {
  console.log('🌱 Seeding mock products to Convex database...\n');

  const products = [
    {
      creemProductId: 'prod_mock_starter',
      name: 'Starter Plan',
      description: 'Perfect for individuals just getting started',
      price: 999,
      currency: 'usd',
      interval: 'month',
      intervalCount: 1,
      metadata: {
        features: ['5 projects', 'Basic support', '1GB storage'],
        popular: false,
      },
      active: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      creemProductId: 'prod_mock_pro',
      name: 'Pro Plan',
      description: 'For professionals who need more power',
      price: 2999,
      currency: 'usd',
      interval: 'month',
      intervalCount: 1,
      metadata: {
        features: ['Unlimited projects', 'Priority support', '10GB storage', 'Advanced analytics'],
        popular: true,
      },
      active: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      creemProductId: 'prod_mock_pro_yearly',
      name: 'Pro Plan (Annual)',
      description: 'Save 20% with annual billing',
      price: 28788,
      currency: 'usd',
      interval: 'year',
      intervalCount: 1,
      metadata: {
        features: ['Unlimited projects', 'Priority support', '10GB storage', 'Advanced analytics'],
        popular: false,
        discount: '20% off',
      },
      active: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      creemProductId: 'prod_mock_enterprise',
      name: 'Enterprise Plan',
      description: 'For teams and organizations',
      price: 9999,
      currency: 'usd',
      interval: 'month',
      intervalCount: 1,
      metadata: {
        features: ['Unlimited everything', '24/7 support', '100GB storage', 'Custom integrations'],
        popular: false,
      },
      active: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      creemProductId: 'prod_mock_lifetime',
      name: 'Lifetime Access',
      description: 'One-time payment for lifetime access',
      price: 29999,
      currency: 'usd',
      interval: 'one_time',
      metadata: {
        features: ['All Pro features', 'Lifetime updates', 'Priority support'],
        type: 'one_time',
      },
      active: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ];

  try {
    for (const product of products) {
      console.log(`📦 Creating: ${product.name}...`);
      
      await client.mutation('mutations:storeProduct', product);
      
      console.log(`✅ Created: ${product.name}`);
    }

    console.log('\n🎉 Success! Created all demo products.');
    console.log('🌐 Open http://localhost:5173/ to see them!');
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\nMake sure Convex dev server is running:');
    console.error('  npx convex dev --typecheck=disable');
  }
}

seedProducts().catch(console.error);
