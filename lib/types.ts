export type AffiliateSource = 'ebay' | 'aliexpress';

export interface Product {
  id: string;
  title: string;
  price: string;
  imageUrl?: string | null;
  affiliateUrl?: string;
  marketplace: AffiliateSource;
  raw?: unknown;
}

export interface GuideRequest {
  topic: string;
  source: AffiliateSource;
  productCount: number;
  tone: 'formal' | 'friendly' | 'script';
}

export interface GuideContent {
  title: string;
  intro: string;
  sections: Array<{
    productId: string;
    heading: string;
    summary: string;
    pros: string[];
    cons: string[];
    price: string;
    affiliateUrl: string;
  }>;
  comparisonTable: Array<Record<string, string>>;
  conclusion: string;
}

export interface GuideState {
  request?: GuideRequest;
  products: Product[];
  content?: GuideContent;
  loading: boolean;
  step: 'idle' | 'fetching-products' | 'generating-guide';
  error?: string;
}

export interface GuideRecord {
  id: string;
  topic: string;
  source: AffiliateSource;
  product_count: number;
  tone: GuideRequest['tone'];
  products: Product[];
  guide: GuideContent;
  created_at: string;
}
