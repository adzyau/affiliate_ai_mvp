import type { AffiliateSource, Product } from '@/lib/types';

export function createPlaceholderProducts(
  source: AffiliateSource,
  count: number,
  topic: string
): Product[] {
  return Array.from({ length: count }).map((_, index) => ({
    id: `${source}-${index + 1}`,
    title: `${capitalize(source)} pick ${index + 1} for ${topic}`,
    price: `$${(79 + index * 10).toFixed(2)}`,
    imageUrl: 'https://via.placeholder.com/320x240?text=Product',
    affiliateUrl: `https://example.com/${source}/${encodeURIComponent(topic)}?item=${index + 1}`,
    marketplace: source,
  }));
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
