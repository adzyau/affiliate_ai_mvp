import { NextResponse } from 'next/server';
import { fetchEbayProducts } from '@/lib/ebay';
import { fetchAliExpressProducts } from '@/lib/aliexpress';
import { guideRequestSchema } from '@/lib/validators';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = guideRequestSchema.safeParse({
      ...payload,
      productCount: Number(payload.productCount ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { message: 'Invalid payload', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { source, topic, productCount } = parsed.data;

    const products =
      source === 'ebay'
        ? await fetchEbayProducts(topic, productCount)
        : await fetchAliExpressProducts(topic, productCount);

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Unexpected error in /api/products', error);
    return NextResponse.json({ message: 'Server error fetching products' }, { status: 500 });
  }
}
