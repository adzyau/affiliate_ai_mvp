import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Hero } from '@/components/Hero';
import { GuideWorkspace } from '@/components/GuideWorkspace';

const font = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Affiliate AI Buyer Guides',
  description: 'Generate affiliate buyer guides with GPT and curated products.',
};

export default function HomePage() {
  return (
    <main className={`flex flex-1 flex-col gap-10 ${font.className}`}>
      <Hero />
      <GuideWorkspace />
    </main>
  );
}
