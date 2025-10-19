import { createPlaceholderProducts } from '@/lib/affiliate';
import type { Product } from '@/lib/types';

const ADMITAD_ACCESS_TOKEN = process.env.ADMITAD_ACCESS_TOKEN;
const ALIEXPRESS_ADVCAMPAIGN_ID = process.env.ALIEXPRESS_ADVCAMPAIGN_ID;

export async function fetchAliExpressProducts(query: string, count: number): Promise<Product[]> {
  if (!ADMITAD_ACCESS_TOKEN || !ALIEXPRESS_ADVCAMPAIGN_ID) {
    return createPlaceholderProducts('aliexpress', count, query);
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    const url = `https://api.admitad.com/advcampaign/${ALIEXPRESS_ADVCAMPAIGN_ID}/products/?q=${encodedQuery}&limit=${count}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${ADMITAD_ACCESS_TOKEN}`,
      },
    });

    if (!response.ok) {
      throw new Error(`AliExpress API responded with ${response.status}`);
    }

    const data = await response.json();
    const items = data?.results ?? [];

    if (!Array.isArray(items) || items.length === 0) {
      return createPlaceholderProducts('aliexpress', count, query);
    }

    return items.slice(0, count).map((item: any, index: number): Product => {
      return {
        id: String(item?.id ?? `ali-${index + 1}`),
        title: item?.name ?? 'AliExpress product',
        price: formatAliExpressPrice(item),
        imageUrl: item?.images?.[0] ?? item?.image ?? undefined,
        affiliateUrl: item?.goto_link ?? item?.link ?? undefined,
        marketplace: 'aliexpress',
        raw: item,
      };
    });
  } catch (error) {
    console.error('Failed to fetch AliExpress products', error);
    return createPlaceholderProducts('aliexpress', count, query);
  }
}

function formatAliExpressPrice(item: any) {
  const currency = item?.currency ?? 'USD';
  const price = item?.price ?? item?.sale_price ?? 0;
  return `${currency} ${Number.parseFloat(price).toFixed(2)}`;
}
