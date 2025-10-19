import { createPlaceholderProducts } from '@/lib/affiliate';
import type { Product } from '@/lib/types';

const EBAY_APP_ID = process.env.EBAY_APP_ID;
const EBAY_PARTNER_CAMPAIGN_ID = process.env.EBAY_PARTNER_CAMPAIGN_ID;
const EBAY_PARTNER_ID = process.env.EBAY_PARTNER_ID;
const EBAY_MARKETPLACE_ID = process.env.EBAY_MARKETPLACE_ID ?? 'EBAY-AU';

export async function fetchEbayProducts(query: string, count: number): Promise<Product[]> {
  if (!EBAY_APP_ID) {
    return createPlaceholderProducts('ebay', count, query);
  }

  const endpoint = 'https://svcs.ebay.com/services/search/FindingService/v1';
  const params = new URLSearchParams({
    'OPERATION-NAME': 'findItemsByKeywords',
    'SERVICE-VERSION': '1.0.0',
    'SECURITY-APPNAME': EBAY_APP_ID,
    'RESPONSE-DATA-FORMAT': 'JSON',
    'GLOBAL-ID': EBAY_MARKETPLACE_ID,
    'paginationInput.entriesPerPage': String(count),
    keywords: query,
  });

  try {
    const response = await fetch(`${endpoint}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`eBay API responded with ${response.status}`);
    }

    const data = await response.json();
    const items =
      data?.findItemsByKeywordsResponse?.[0]?.searchResult?.[0]?.item ?? [];

    if (!Array.isArray(items) || items.length === 0) {
      return createPlaceholderProducts('ebay', count, query);
    }

    return items.slice(0, count).map((item: any, index: number): Product => {
      const viewUrl = item?.viewItemURL?.[0];
      return {
        id: item?.itemId?.[0] ?? `ebay-${index + 1}`,
        title: item?.title?.[0] ?? 'Untitled product',
        price: formatEbayPrice(item?.sellingStatus?.[0]?.currentPrice?.[0]),
        imageUrl: item?.galleryURL?.[0] ?? undefined,
        affiliateUrl:
          viewUrl && EBAY_PARTNER_ID && EBAY_PARTNER_CAMPAIGN_ID
            ? buildEbayAffiliateLink(viewUrl)
            : viewUrl,
        marketplace: 'ebay',
        raw: item,
      };
    });
  } catch (error) {
    console.error('Failed to fetch eBay products', error);
    return createPlaceholderProducts('ebay', count, query);
  }
}

function formatEbayPrice(priceNode: any) {
  if (!priceNode) return 'N/A';
  const value = priceNode?.__value__ ?? priceNode?.value ?? priceNode;
  const currency = priceNode?.['@currencyId'] ?? 'AUD';
  return `${currency} ${Number.parseFloat(value).toFixed(2)}`;
}

function buildEbayAffiliateLink(viewUrl: string) {
  const encodedDest = encodeURIComponent(viewUrl);
  return `https://rover.ebay.com/rover/1/${EBAY_PARTNER_ID}-${EBAY_PARTNER_CAMPAIGN_ID}/0/1?ff3=4&mpre=${encodedDest}`;
}
