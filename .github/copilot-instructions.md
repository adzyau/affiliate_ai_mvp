# Copilot Instructions for Affiliate AI MVP

## Project Overview
This is a Next.js 14 application that generates AI-powered buyer guides with affiliate product integrations. The app uses Supabase for authentication and data storage, OpenAI for content generation, and integrates with multiple marketplace APIs (eBay, AliExpress).

## Architecture & Data Flow

### Key Components
- `app/` - Next.js App Router pages and API routes
- `components/` - React components with Tailwind UI
- `lib/` - Utility functions and external integrations
  - `supabase/` - Database and auth clients
  - `affiliate.ts`, `ebay.ts`, `aliexpress.ts` - Marketplace integrations
  - `openai.ts` - AI generation service

### Data Flow
1. User authenticates via Supabase (email/password)
2. Guide generation flow:
   - User submits preferences via `GuideForm`
   - API fetches products from marketplaces
   - OpenAI generates guide content
   - Result stored in Supabase `guides` table

## Development Workflow

### Environment Setup
1. Copy `.env.example` to `.env.local`
2. Required credentials:
   - Supabase project credentials
   - OpenAI API key
   - Marketplace API keys (eBay/AliExpress)

### Key Commands
```bash
npm install        # Install dependencies
npm run dev       # Start development server
npm run lint      # Run ESLint
npm run format    # Format with Prettier
```

## Project Conventions

### State Management
- Server components by default (no `'use client'` directive)
- Global state via context providers in `components/Providers.tsx`
- Supabase session management in `UserProvider`
- Guide state management in `GuideStateProvider`

### API Structure
- Route handlers in `app/api/`
- Marketplace API calls wrapped in retry/fallback logic
- OpenAI interactions use streaming responses
- Guide generation follows product search → content generation flow

### Database Patterns
- Row-level security policies enforce user data isolation
- Guides table schema includes:
  - UUID primary keys
  - User reference with cascade delete
  - JSONB fields for products and generated content
  - Timestamp tracking

## Common Workflows

### Adding New Marketplace
1. Create API client in `lib/[marketplace].ts`
2. Implement product search interface
3. Add to product aggregation in `api/products/route.ts`
4. Update guide generation prompt in `prompts/productBlogPrompt.txt`

### Extending Guide Generation
1. Update prompt template in `prompts/`
2. Modify generation parameters in `api/generate-guide/route.ts`
3. Update guide schema in `lib/validators.ts`
4. Adjust output preview in `components/OutputPreview.tsx`

## Integration Points
- Authentication: Supabase Auth with email/password
- Database: Supabase PostgreSQL with RLS
- AI: OpenAI API with streaming
- Marketplaces: eBay & AliExpress APIs
- UI: Tailwind UI components