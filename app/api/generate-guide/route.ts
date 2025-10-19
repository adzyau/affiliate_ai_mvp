import { NextResponse } from 'next/server';
import { generateGuideContent } from '@/lib/openai';
import { guideGenerationRequestSchema } from '@/lib/validators';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = guideGenerationRequestSchema.safeParse({
      ...payload,
      productCount: Number(payload.productCount ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { message: 'Invalid payload', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const guide = await generateGuideContent(parsed.data);

    return NextResponse.json({ guide });
  } catch (error) {
    console.error('Unexpected error in /api/generate-guide', error);
    return NextResponse.json({ message: 'Server error generating guide' }, { status: 500 });
  }
}
