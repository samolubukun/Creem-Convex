/**
 * Simple script to create products in CREEM directly
 * Run with: node scripts/createProducts.js
 */

const CREEM_API_KEY = 'creem_test_1tDGSxg7SvDf4FFjikgxHy';
const CREEM_API_URL = 'https://api.creem.io/v1';

async function createProduct(product) {
  console.log(`\n📦 Creating: ${product.name}...`);
  
  try {
    const response = await fetch(`${CREEM_API_URL}/products`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CREEM_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(product),
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error(`❌ Failed: ${data.error?.message || 'Unknown error'}`);
      console.error('Response:', JSON.stringify(data, null, 2));
      return null;
    }

    console.log(`✅ Success! Product ID: ${data.id || data.data?.id}`);
    return data;
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    return null;
  }
}

async function seedProducts() {
  console.log('🌱 Seeding demo products to CREEM...\n');
  console.log('API Key:', CREEM_API_KEY.substring(0, 20) + '...');
  console.log('API URL:', CREEM_API_URL);

  const products = [
    {
      name: 'Starter Plan',
      description: 'Perfect for individuals just getting started',
      price: 999, // $9.99/month
      currency: 'usd',
      recurring: {
        interval: 'month',
        interval_count: 1,
      },
      metadata: {
        features: JSON.stringify(['5 projects', 'Basic support', '1GB storage']),
        popular: 'false',
      },
    },
    {
      name: 'Pro Plan',
      description: 'For professionals who need more power',
      price: 2999, // $29.99/month
      currency: 'usd',
      recurring: {
        interval: 'month',
        interval_count: 1,
      },
      metadata: {
        features: JSON.stringify(['Unlimited projects', 'Priority support', '10GB storage', 'Advanced analytics']),
        popular: 'true',
      },
    },
    {
      name: 'Lifetime Access',
      description: 'One-time payment for lifetime access',
      price: 29999, // $299.99 one-time
      currency: 'usd',
      metadata: {
        features: JSON.stringify(['All Pro features', 'Lifetime updates', 'Priority support']),
        type: 'one_time',
      },
    },
  ];

  const results = [];
  for (const product of products) {
    const result = await createProduct(product);
    results.push(result);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between requests
  }

  const successful = results.filter(r => r !== null).length;
  console.log(`\n🎉 Done! Created ${successful}/${products.length} products.`);
  
  if (successful === 0) {
    console.log('\n💡 Tip: Check if your CREEM API key is valid and has the right permissions.');
    console.log('You can also create products manually in the CREEM dashboard.');
  }
}

seedProducts().catch(console.error);
