# TODO List - AI Buyer's Guide Generator MVP

## General
- [x] Setup project structure using Next.js + Tailwind
- [x] Configure Supabase (auth + DB)
- [ ] Setup Stripe billing for SaaS plans

## Input UI
- [x] Build form for user to enter topic (e.g. "Best solar lights for garden")
- [x] Dropdown to select affiliate source (eBay, AliExpress)
- [x] Input: number of products to include (5-10)
- [x] Optional: tone/style selector (e.g. formal, blog, script)

## Affiliate Integration
### eBay Australia
- [ ] Register for eBay Developer Program + get keys
- [x] Implement search via eBay Finding API
- [x] Build affiliate link generator using eBay's rover URL format
- [x] Validate results + clean product data (title, price, image)

### AliExpress
- [ ] Register on Admitad or Portals Affiliate Program
- [x] Implement product search (via API or HTML scrape)
- [x] Generate affiliate deep links using your tracking ID
- [x] Clean/format AliExpress product results

## GPT Integration
- [x] Write prompt templates:
  - [x] Product summaries
  - [x] Pros/cons
  - [x] SEO-optimized intro & conclusion
- [x] Create backend API route for content generation (GPT-4 Turbo)
- [ ] Handle rate limits and token usage tracking

## Output Formatting
- [x] Generate full blog post layout with product cards
- [ ] Enable export as:
  - [ ] HTML
  - [ ] Markdown
  - [ ] WordPress REST API (optional)
- [ ] Allow user to copy/download content

## Auth & Usage
- [x] Add login/signup with Supabase Auth
- [ ] Implement usage limits (e.g., 3 reports/month free tier)
- [x] Track history of generated reports (optional)

## Payments & Plans
- [ ] Setup Stripe pricing tiers (Free, Pro, Agency)
- [ ] Link usage limits to plans
- [ ] Create upgrade/checkout flow

## Launch
- [ ] Deploy frontend via Vercel
- [ ] Set up backend functions for API and content gen
- [ ] Test output with multiple niches (tech, tools, fashion, etc.)
- [ ] Build sample blog using tool and track revenue

## Validation
- [ ] Launch on Reddit (r/SEO, r/AffiliateMarketing)
- [ ] Post demo in Facebook groups and affiliate forums
- [ ] Collect feedback, iterate on top requests
