import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { GuideRecord } from '@/lib/types';
import { guideContentSchema, guidePersistSchema, productSchema } from '@/lib/validators';

export async function GET() {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({ message: 'Supabase is not configured.' }, { status: 503 });
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('guides')
    .select('*')
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('Failed to fetch guides', error);
    return NextResponse.json({ message: 'Failed to load guides.' }, { status: 500 });
  }

  const guides = (data ?? []).map(transformGuideRow);

  return NextResponse.json({ guides });
}

export async function POST(request: Request) {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    return NextResponse.json({ message: 'Supabase is not configured.' }, { status: 503 });
  }

  const payload = await request.json();
  const normalized = {
    ...payload,
    request: {
      ...payload?.request,
      productCount: Number(payload?.request?.productCount ?? 0),
    },
  };

  const parsed = guidePersistSchema.safeParse(normalized);

  if (!parsed.success) {
    return NextResponse.json({ message: 'Invalid payload', issues: parsed.error.flatten() }, { status: 400 });
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { request: requestData, guide, products } = parsed.data;

  const { data, error } = await supabase
    .from('guides')
    .insert({
      user_id: session.user.id,
      topic: requestData.topic,
      source: requestData.source,
      product_count: requestData.productCount,
      tone: requestData.tone,
      products,
      guide,
    })
    .select('*')
    .single();

  if (error) {
    console.error('Failed to insert guide', error);
    return NextResponse.json({ message: 'Failed to save guide.' }, { status: 500 });
  }

  return NextResponse.json({ guide: transformGuideRow(data) });
}

function transformGuideRow(row: any): GuideRecord {
  const parsedProducts = productSchema.array().safeParse(row?.products ?? []);
  const parsedGuide = guideContentSchema.safeParse(row?.guide ?? {});

  const guidePayload: GuideRecord['guide'] = parsedGuide.success
    ? parsedGuide.data
    : {
        title: typeof row?.guide?.title === 'string' ? row.guide.title : 'Untitled guide',
        intro: typeof row?.guide?.intro === 'string' ? row.guide.intro : '',
        sections: Array.isArray(row?.guide?.sections)
          ? (row.guide.sections as GuideRecord['guide']['sections'])
          : [],
        comparisonTable: Array.isArray(row?.guide?.comparisonTable)
          ? (row.guide.comparisonTable as GuideRecord['guide']['comparisonTable'])
          : [],
        conclusion: typeof row?.guide?.conclusion === 'string' ? row.guide.conclusion : '',
      };

  return {
    id: row.id,
    topic: row.topic,
    source: row.source,
    product_count: row.product_count,
    tone: row.tone,
    products: parsedProducts.success ? parsedProducts.data : [],
    guide: guidePayload,
    created_at: row.created_at,
  };
}
