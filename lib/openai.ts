import { readFile } from 'node:fs/promises';
import path from 'node:path';
import OpenAI from 'openai';
import type { GuideContent } from '@/lib/types';
import type { GuideGenerationInput } from '@/lib/validators';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';

let promptTemplate: string | null = null;

async function loadPromptTemplate() {
  if (promptTemplate) return promptTemplate;
  const filePath = path.join(process.cwd(), 'prompts', 'productBlogPrompt.txt');
  promptTemplate = await readFile(filePath, 'utf-8');
  return promptTemplate;
}

export async function generateGuideContent(input: GuideGenerationInput): Promise<GuideContent> {
  if (!OPENAI_API_KEY) {
    return createMockGuide(input);
  }

  try {
    const client = new OpenAI({ apiKey: OPENAI_API_KEY });
    const prompt = await buildPrompt(input);
    const response = await client.chat.completions.create({
      model: OPENAI_MODEL,
      temperature: 0.6,
      messages: [
        {
          role: 'system',
          content: 'You are an expert affiliate content creator who outputs valid JSON only.',
        },
        {
          role: 'user',
          content: `${prompt}\n\nReturn a JSON object matching this TypeScript type strictly: {"title": string, "intro": string, "sections": Array<{"productId": string, "heading": string, "summary": string, "pros": string[], "cons": string[], "price": string, "affiliateUrl": string}>, "comparisonTable": Array<Record<string, string>>, "conclusion": string}.`,
        },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('OpenAI returned an empty response');
    }

    const parsed = parseJson(content);
    return parsed as GuideContent;
  } catch (error) {
    console.error('Falling back to mock guide because OpenAI call failed', error);
    return createMockGuide(input);
  }
}

async function buildPrompt(input: GuideGenerationInput) {
  const template = await loadPromptTemplate();
  const productJsonl = input.products
    .map(product =>
      JSON.stringify({
        id: product.id,
        title: product.title,
        price: product.price,
        affiliateUrl: product.affiliateUrl,
        imageUrl: product.imageUrl,
      })
    )
    .join('\n');

  return template
    .replace('{PRODUCT_TYPE}', input.topic)
    .replace('{AUDIENCE_OR_USE_CASE}', input.topic)
    .replace('{NUMBER}', String(input.productCount))
    .replace('{PRODUCT_DATA_JSONL}', productJsonl);
}

function parseJson(raw: string) {
  const clean = raw
    .replace(/^```json\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(clean);
}

function createMockGuide(input: GuideGenerationInput): GuideContent {
  const sections = input.products.map(product => ({
    productId: product.id,
    heading: product.title,
    summary: `Why ${product.title} stands out for ${input.topic.toLowerCase()}.`,
    pros: ['Reliable build quality', 'Solid value for the price', 'Positive customer reviews'],
    cons: ['Limited color options'],
    price: product.price,
    affiliateUrl: product.affiliateUrl ?? 'https://example.com',
  }));

  const comparisonTable = input.products.map(product => ({
    Product: product.title,
    Price: product.price,
    Highlight: 'Great overall pick',
  }));

  return {
    title: `Best picks for ${input.topic} (2025 Guide)`,
    intro: `We compared ${input.products.length} standout options so you can find the ideal fit for ${input.topic.toLowerCase()}.`,
    sections,
    comparisonTable,
    conclusion: `Choose the product that best matches your budget and priorities—each option excels for ${input.topic.toLowerCase()}.`,
  };
}
