/* ==========================================================================
   SearchPulse Analytics - Data Store & GSC Sample Datasets + CSV Parser
   100% Portable (works over file:// and http:// without CORS issues)
   ========================================================================== */
(function (global) {
  "use strict";

  var STORAGE_KEY_PROP = "sp_active_property_v1";
  var STORAGE_KEY_CUSTOM = "sp_custom_dataset_v1";

  function generateDailySeries(days, baseClicks, baseImpr, baseCtr, basePos, growth) {
    var series = [];
    var now = new Date(2026, 11, 31);
    for (var i = days - 1; i >= 0; i--) {
      var d = new Date(now);
      d.setDate(now.getDate() - i);
      var iso = d.toISOString().slice(0, 10);
      var label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      var wave = Math.sin((days - i) * 0.45) * 0.12 + Math.cos((days - i) * 0.18) * 0.06;
      var trendFactor = 1 + ((days - i) / days) * growth;
      var weekdayDip = (d.getDay() === 0 || d.getDay() === 6) ? 0.88 : 1.04;
      var impr = Math.round(baseImpr * trendFactor * weekdayDip * (1 + wave));
      var ctr = Math.max(0.8, +(baseCtr * (1 + wave * 0.35)).toFixed(2));
      var clicks = Math.round(impr * (ctr / 100));
      var pos = Math.max(1.5, +(basePos - ((days - i) / days) * (growth * 4) - wave * 1.4).toFixed(1));
      series.push({ date: iso, label: label, clicks: clicks, impressions: impr, ctr: ctr, position: pos });
    }
    return series;
  }

  var PROPERTIES = {
    "techpulse-blog.com": {
      id: "techpulse-blog.com",
      name: "techpulse-blog.com",
      category: "Technology & SEO Editorial",
      healthScore: 84,
      deltas: { clicks: "+14.8%", impressions: "+22.1%", ctr: "-0.3%", position: "+1.4 pos" },
      daily90: generateDailySeries(90, 1280, 38500, 3.32, 11.8, 0.24),
      devices: [
        { device: "Mobile", clicks: 26420, impressions: 842000, ctr: 3.14, position: 11.2, share: 62 },
        { device: "Desktop", clicks: 14180, impressions: 374000, ctr: 3.79, position: 9.8, share: 33 },
        { device: "Tablet", clicks: 1920, impressions: 64000, ctr: 3.00, position: 12.1, share: 5 }
      ],
      countries: [
        { country: "United States", clicks: 16450, impressions: 468000, ctr: 3.51, position: 10.4 },
        { country: "India", clicks: 10240, impressions: 342000, ctr: 2.99, position: 11.8 },
        { country: "United Kingdom", clicks: 5120, impressions: 142000, ctr: 3.61, position: 9.9 },
        { country: "Canada", clicks: 3890, impressions: 108000, ctr: 3.60, position: 10.1 },
        { country: "Germany", clicks: 2910, impressions: 96000, ctr: 3.03, position: 12.3 }
      ],
      queries: [
        { query: "google search console ctr optimization", clicks: 4120, impressions: 68400, ctr: 6.02, position: 4.2, intent: "Informational", device: "Desktop", trend: "+18%" },
        { query: "crawled currently not indexed fix", clicks: 3890, impressions: 124500, ctr: 3.12, position: 6.8, intent: "Troubleshooting", device: "Mobile", trend: "+26%" },
        { query: "core web vitals inp threshold", clicks: 2740, impressions: 98200, ctr: 2.79, position: 7.4, intent: "Informational", device: "Mobile", trend: "+11%" },
        { query: "robots txt disallow examples", clicks: 5340, impressions: 74100, ctr: 7.21, position: 2.9, intent: "Reference", device: "Desktop", trend: "+9%" },
        { query: "low ctr high impressions seo", clicks: 1680, impressions: 89300, ctr: 1.88, position: 8.6, intent: "Commercial", device: "Mobile", trend: "+31%" },
        { query: "canonical tag vs 301 redirect", clicks: 2980, impressions: 51400, ctr: 5.80, position: 3.8, intent: "Informational", device: "Desktop", trend: "+5%" },
        { query: "mobile usability issues search console", clicks: 1420, impressions: 63800, ctr: 2.23, position: 9.4, intent: "Troubleshooting", device: "Mobile", trend: "-4%" },
        { query: "seo audit checklist pdf", clicks: 3410, impressions: 61200, ctr: 5.57, position: 4.6, intent: "Transactional", device: "Desktop", trend: "+14%" },
        { query: "meta description pixel width", clicks: 2210, impressions: 43200, ctr: 5.12, position: 4.1, intent: "Reference", device: "Desktop", trend: "+7%" },
        { query: "soft 404 error how to fix", clicks: 1190, impressions: 71500, ctr: 1.66, position: 11.3, intent: "Troubleshooting", device: "Mobile", trend: "+19%" }
      ],
      pages: [
        {
          url: "https://techpulse-blog.com/guides/crawled-currently-not-indexed",
          title: "Crawled - Currently Not Indexed: Complete Diagnosis Guide",
          metaDescription: "Learn why Google crawls pages without indexing them and follow our 7-step technical audit to recover index coverage.",
          clicks: 8420, impressions: 218000, ctr: 3.86, position: 5.9, wordCount: 2450,
          status: 200, indexed: "Indexed", mobileUsable: true, lcp: "2.1s", cls: "0.04", inp: "140ms",
          tier: "High Performing", issue: "None", suggestion: "Add FAQ schema to capture rich snippets and push CTR above 5%."
        },
        {
          url: "https://techpulse-blog.com/tools/ctr-optimization-playbook",
          title: "CTR Optimization Guide for Websites",
          metaDescription: "Tips to improve click through rate in Google Search Console.",
          clicks: 2910, impressions: 164000, ctr: 1.77, position: 7.2, wordCount: 1620,
          status: 200, indexed: "Indexed", mobileUsable: true, lcp: "2.3s", cls: "0.06", inp: "165ms",
          tier: "Needs CTR Boost", issue: "Generic title & short meta description",
          suggestion: "Rewrite title with specific outcome + year (e.g., '11 Proven CTR Fixes for Low-Click Pages [2026]') and expand meta to 145 chars."
        },
        {
          url: "https://techpulse-blog.com/seo/robots-txt-complete-reference",
          title: "Robots.txt Syntax & Disallow Rules (With Real Examples)",
          metaDescription: "Master robots.txt directives, wildcards, and crawl-delay settings with tested Googlebot examples.",
          clicks: 9840, impressions: 132000, ctr: 7.45, position: 2.7, wordCount: 2180,
          status: 200, indexed: "Indexed", mobileUsable: true, lcp: "1.8s", cls: "0.02", inp: "115ms",
          tier: "High Performing", issue: "None", suggestion: "Maintain quarterly review; internal link to URL inspection workflow."
        },
        {
          url: "https://techpulse-blog.com/mobile-usability-core-web-vitals",
          title: "Mobile Usability & Core Web Vitals Checklist",
          metaDescription: "Fix mobile viewport, tap target, and INP responsiveness issues flagged in Search Console.",
          clicks: 1480, impressions: 94000, ctr: 1.57, position: 10.6, wordCount: 1120,
          status: 200, indexed: "Indexed", mobileUsable: false, lcp: "3.4s", cls: "0.18", inp: "260ms",
          tier: "Low Performing", issue: "CLS 0.18 & small tap targets on mobile table",
          suggestion: "Reserve image dimensions to drop CLS below 0.1 and wrap wide code blocks in scrollable containers."
        },
        {
          url: "https://techpulse-blog.com/archive/2023-seo-trends",
          title: "SEO Trends and Algorithm Updates Archive",
          metaDescription: "Historical overview of search ranking updates.",
          clicks: 310, impressions: 42000, ctr: 0.74, position: 16.4, wordCount: 640,
          status: 200, indexed: "Crawled - currently not indexed", mobileUsable: true, lcp: "2.4s", cls: "0.05", inp: "150ms",
          tier: "Low Performing", issue: "Thin outdated content (content decay)",
          suggestion: "Consolidate with current 2026 algorithm guide via 301 redirect or refresh with original data."
        },
        {
          url: "https://techpulse-blog.com/resources/technical-seo-audit-template",
          title: "Technical SEO Audit Checklist (Free Template & Metrics)",
          metaDescription: "Download a structured 42-point technical SEO checklist covering crawlability, canonicals, sitemaps, and index health.",
          clicks: 5690, impressions: 102000, ctr: 5.58, position: 4.3, wordCount: 2890,
          status: 200, indexed: "Indexed", mobileUsable: true, lcp: "2.0s", cls: "0.03", inp: "125ms",
          tier: "High Performing", issue: "None", suggestion: "Add interactive checklist preview above the fold."
        }
      ],
      coverage: [
        { status: "Indexed & Valid", count: 418, type: "success", action: "Monitor weekly for ranking stability" },
        { status: "Crawled - currently not indexed", count: 47, type: "warning", action: "Improve content depth, internal links & prune thin duplicates" },
        { status: "Duplicate without user-selected canonical", count: 19, type: "warning", action: "Add self-referencing rel=canonical tags on parameter URLs" },
        { status: "Soft 404", count: 8, type: "danger", action: "Return true 404/410 for empty tag archives or restore content" },
        { status: "Not found (404)", count: 14, type: "danger", action: "301 redirect high-backlink 404s to closest relevant resource" },
        { status: "Blocked by robots.txt", count: 26, type: "neutral", action: "Verify intentional blocking of /admin/ and /search?q= paths" }
      ]
    },

    "verdant-shop.io": {
      id: "verdant-shop.io",
      name: "verdant-shop.io",
      category: "Sustainable E-Commerce Store",
      healthScore: 76,
      deltas: { clicks: "+8.4%", impressions: "+19.5%", ctr: "-0.6%", position: "+0.7 pos" },
      daily90: generateDailySeries(90, 890, 31000, 2.87, 13.4, 0.16),
      devices: [
        { device: "Mobile", clicks: 19800, impressions: 720000, ctr: 2.75, position: 13.1, share: 69 },
        { device: "Desktop", clicks: 7920, impressions: 228000, ctr: 3.47, position: 10.9, share: 27 },
        { device: "Tablet", clicks: 1120, impressions: 41000, ctr: 2.73, position: 13.8, share: 4 }
      ],
      countries: [
        { country: "United States", clicks: 13200, impressions: 420000, ctr: 3.14, position: 11.9 },
        { country: "United Kingdom", clicks: 6410, impressions: 198000, ctr: 3.24, position: 11.2 },
        { country: "Australia", clicks: 4190, impressions: 141000, ctr: 2.97, position: 12.6 },
        { country: "Canada", clicks: 3120, impressions: 112000, ctr: 2.79, position: 13.4 }
      ],
      queries: [
        { query: "bamboo insulated water bottle", clicks: 3210, impressions: 82400, ctr: 3.90, position: 5.4, intent: "Transactional", device: "Mobile", trend: "+14%" },
        { query: "reusable beeswax food wraps", clicks: 2450, impressions: 91200, ctr: 2.69, position: 6.9, intent: "Commercial", device: "Mobile", trend: "+21%" },
        { query: "zero waste kitchen starter kit", clicks: 1840, impressions: 76500, ctr: 2.41, position: 8.1, intent: "Transactional", device: "Mobile", trend: "+17%" },
        { query: "compostable phone case biodegradable", clicks: 1290, impressions: 68100, ctr: 1.89, position: 9.7, intent: "Commercial", device: "Mobile", trend: "+9%" },
        { query: "organic cotton tote bag bulk", clicks: 2980, impressions: 54000, ctr: 5.52, position: 3.6, intent: "Transactional", device: "Desktop", trend: "+12%" },
        { query: "eco friendly gift box ideas", clicks: 940, impressions: 84000, ctr: 1.12, position: 12.4, intent: "Informational", device: "Mobile", trend: "-6%" }
      ],
      pages: [
        {
          url: "https://verdant-shop.io/products/bamboo-insulated-bottle",
          title: "Bamboo Insulated Water Bottle 750ml | Verdant Shop",
          metaDescription: "Double-wall stainless steel bottle wrapped in sustainably harvested bamboo. Keeps drinks cold 24h. Free shipping over $45.",
          clicks: 4920, impressions: 114000, ctr: 4.32, position: 4.8, wordCount: 980,
          status: 200, indexed: "Indexed", mobileUsable: true, lcp: "2.2s", cls: "0.05", inp: "155ms",
          tier: "High Performing", issue: "None", suggestion: "Add Product aggregateRating & price schema for rich results."
        },
        {
          url: "https://verdant-shop.io/collections/zero-waste-kitchen",
          title: "Zero Waste Kitchen Collection",
          metaDescription: "Shop sustainable kitchen items.",
          clicks: 1620, impressions: 118000, ctr: 1.37, position: 8.9, wordCount: 410,
          status: 200, indexed: "Indexed", mobileUsable: false, lcp: "3.8s", cls: "0.22", inp: "290ms",
          tier: "Needs CTR Boost", issue: "Slow LCP (3.8s) & weak meta description",
          suggestion: "Compress hero banner WebP, add 300 words of buyer guide copy, and include free-shipping & plastic-free USP in meta."
        },
        {
          url: "https://verdant-shop.io/products/beeswax-wraps-3pack?variant=402",
          title: "Beeswax Food Wraps 3-Pack",
          metaDescription: "Natural reusable food wraps made with organic cotton and beeswax.",
          clicks: 410, impressions: 39000, ctr: 1.05, position: 14.2, wordCount: 520,
          status: 200, indexed: "Duplicate without user-selected canonical", mobileUsable: true, lcp: "2.6s", cls: "0.07", inp: "180ms",
          tier: "Low Performing", issue: "Variant URL competing with parent product URL",
          suggestion: "Set canonical tag to clean URL without ?variant= query parameter."
        }
      ],
      coverage: [
        { status: "Indexed & Valid", count: 612, type: "success", action: "Monitor product stock & schema validity" },
        { status: "Duplicate without user-selected canonical", count: 84, type: "warning", action: "Canonicalize ?sort= and ?variant= parameterized URLs" },
        { status: "Crawled - currently not indexed", count: 52, type: "warning", action: "De-index empty facet filter pages" },
        { status: "Not found (404)", count: 29, type: "danger", action: "Redirect discontinued SKUs to parent category pages" }
      ]
    },

    "cloudscale-saas.dev": {
      id: "cloudscale-saas.dev",
      name: "cloudscale-saas.dev",
      category: "B2B Developer Cloud Platform",
      healthScore: 91,
      deltas: { clicks: "+21.4%", impressions: "+17.8%", ctr: "+0.8%", position: "+2.1 pos" },
      daily90: generateDailySeries(90, 1840, 44000, 4.18, 8.9, 0.30),
      devices: [
        { device: "Desktop", clicks: 38200, impressions: 820000, ctr: 4.66, position: 7.4, share: 76 },
        { device: "Mobile", clicks: 10800, impressions: 310000, ctr: 3.48, position: 10.6, share: 21 },
        { device: "Tablet", clicks: 1420, impressions: 42000, ctr: 3.38, position: 10.1, share: 3 }
      ],
      countries: [
        { country: "United States", clicks: 24100, impressions: 510000, ctr: 4.73, position: 7.2 },
        { country: "Germany", clicks: 6820, impressions: 162000, ctr: 4.21, position: 8.4 },
        { country: "India", clicks: 6150, impressions: 178000, ctr: 3.46, position: 9.8 },
        { country: "United Kingdom", clicks: 4920, impressions: 118000, ctr: 4.17, position: 8.1 }
      ],
      queries: [
        { query: "kubernetes autoscaling best practices", clicks: 5420, impressions: 92000, ctr: 5.89, position: 3.4, intent: "Informational", device: "Desktop", trend: "+24%" },
        { query: "serverless postgres connection pooling", clicks: 4180, impressions: 78000, ctr: 5.36, position: 4.1, intent: "Commercial", device: "Desktop", trend: "+33%" },
        { query: "docker multi stage build size reduction", clicks: 6120, impressions: 84000, ctr: 7.29, position: 2.2, intent: "Reference", device: "Desktop", trend: "+15%" },
        { query: "managed redis vs self hosted cost", clicks: 1840, impressions: 64200, ctr: 2.87, position: 6.7, intent: "Commercial", device: "Desktop", trend: "+28%" }
      ],
      pages: [
        {
          url: "https://cloudscale-saas.dev/docs/kubernetes-hpa-guide",
          title: "Kubernetes Horizontal Pod Autoscaler: Production Tuning Guide",
          metaDescription: "Configure CPU, memory, and custom Prometheus metrics for reliable Kubernetes autoscaling with YAML examples.",
          clicks: 11400, impressions: 186000, ctr: 6.13, position: 3.1, wordCount: 3120,
          status: 200, indexed: "Indexed", mobileUsable: true, lcp: "1.6s", cls: "0.01", inp: "95ms",
          tier: "High Performing", issue: "None", suggestion: "Add interactive YAML validator widget to increase dwell time."
        },
        {
          url: "https://cloudscale-saas.dev/compare/managed-redis-pricing",
          title: "Managed Redis vs Self-Hosted Redis",
          metaDescription: "Compare latency and cost.",
          clicks: 1920, impressions: 88000, ctr: 2.18, position: 6.4, wordCount: 1340,
          status: 200, indexed: "Indexed", mobileUsable: true, lcp: "1.9s", cls: "0.03", inp: "110ms",
          tier: "Needs CTR Boost", issue: "Truncated value proposition in meta description",
          suggestion: "Add TCO calculator mention & 2026 pricing comparison table in title/meta."
        }
      ],
      coverage: [
        { status: "Indexed & Valid", count: 845, type: "success", action: "Healthy docs & product coverage" },
        { status: "Crawled - currently not indexed", count: 14, type: "warning", action: "Review auto-generated changelog tag pages" },
        { status: "Blocked by robots.txt", count: 18, type: "neutral", action: "Legacy v1 API docs intentionally disallowed" }
      ]
    }
  };

  var SEO_GUIDES = [
    {
      id: "ctr-striking-distance",
      category: "CTR Optimization",
      readTime: "7 min read",
      level: "Intermediate",
      title: "Turning High-Impression, Low-CTR Queries into Organic Traffic",
      summary: "How to spot position 4–12 'striking distance' keywords in Google Search Console and rewrite titles & meta descriptions to double click-through rates without building new backlinks.",
      keyTakeaways: [
        "Filter Search Console queries for Position 4.0 to 12.0 with >1,000 monthly impressions and CTR below the position benchmark (e.g., <3.5% at pos 5).",
        "Align title tags with explicit search intent: troubleshooting queries respond to 'How to Fix' + symptom; comparison queries respond to benchmarks and clear criteria.",
        "Keep title tags within ~580px (roughly 50–60 characters) so Google does not truncate your primary value proposition on mobile.",
        "Write action-oriented meta descriptions (135–155 characters) that reinforce what the user achieves on the page rather than repeating the headline."
      ],
      sections: [
        {
          heading: "1. Identifying CTR Outliers in Search Console",
          body: "Raw CTR alone is misleading because a keyword ranking at position #9 naturally receives fewer clicks than one at #2. Always evaluate CTR relative to average position. In SearchPulse, pages flagged as 'Needs CTR Boost' have strong impression volume and page-one visibility (positions 4–10) while lagging at least 35% behind expected CTR for their rank."
        },
        {
          heading: "2. The 4-Part High-CTR Title Formula",
          body: "Effective search titles combine (a) the exact primary topic near the start, (b) a concrete outcome or specificity marker such as 'Step-by-Step Guide', '2026 Checklist', or 'Free Template', and (c) zero fluff words. Avoid keyword stuffing—Google frequently rewrites titles that repeat phrases or exceed pixel limits."
        },
        {
          heading: "3. Measuring Before-and-After Impact",
          body: "After updating a title or meta description, request re-indexing via the URL Inspection Tool and annotate the change date. Compare the 28-day window after re-crawl against the prior 28 days for the exact query set while confirming average position remained stable."
        }
      ]
    },
    {
      id: "crawled-not-indexed",
      category: "Indexing & Crawl",
      readTime: "8 min read",
      level: "Technical",
      title: "Diagnosing 'Crawled - Currently Not Indexed' & 'Discovered - Not Indexed'",
      summary: "Understand the crucial difference between Google knowing a URL exists versus crawling it and choosing not to index it—and the exact structural fixes for each.",
      keyTakeaways: [
        "'Discovered - currently not indexed' indicates crawl budget or server capacity throttling before Googlebot even fetched the HTML.",
        "'Crawled - currently not indexed' means Googlebot downloaded the page and evaluated its quality, uniqueness, or internal link importance as insufficient.",
        "Never blindly resubmit hundreds of low-value URLs; fix thin content, canonical conflicts, and orphan pages first."
      ],
      sections: [
        {
          heading: "Discovered vs. Crawled: What Googlebot Actually Did",
          body: "When a URL sits in 'Discovered - currently not indexed', Google found the link in your sitemap or internal graph but postponed fetching it to avoid overloading your origin server or wasting crawl budget on low-priority patterns (like infinite calendar or search parameter URLs)."
        },
        {
          heading: "Fixing Quality & Consolidation Signals",
          body: "For 'Crawled - currently not indexed', audit whether the page overlaps with another URL targeting the same intent. Consolidate overlapping posts with 301 redirects, add genuine original examples or data tables, and link to critical pages from high-authority hub pages so PageRank flows naturally."
        }
      ]
    },
    {
      id: "mobile-usability-cwv",
      category: "Mobile & UX",
      readTime: "6 min read",
      level: "Essential",
      title: "Mobile Usability & Core Web Vitals: Passing LCP, INP, and CLS",
      summary: "Mobile-first indexing means Google evaluates your mobile DOM for both ranking and user experience. Learn practical fixes for layout shifts, slow hero images, and cramped tap targets.",
      keyTakeaways: [
        "Target LCP <= 2.5s, INP <= 200ms, and CLS <= 0.1 at the 75th percentile of real user visits.",
        "Always include <meta name='viewport' content='width=device-width, initial-scale=1'> and prevent horizontal overflow at 360px–375px.",
        "Specify explicit width and height attributes on images, embeds, and ad containers to eliminate Cumulative Layout Shift (CLS)."
      ],
      sections: [
        {
          heading: "Why Mobile Usability Directly Affects Search Visibility",
          body: "Over 60% of organic impressions on editorial and e-commerce sites occur on mobile devices. Unresponsive tables, tiny 11px fonts, or buttons placed closer than 8px cause immediate pogo-sticking back to search results."
        },
        {
          heading: "Quick Wins for INP (Interaction to Next Paint)",
          body: "Break up heavy JavaScript initialization tasks, defer non-critical third-party analytics scripts, and avoid synchronous layout thrashing during click or input handlers so visual feedback appears within 200 milliseconds."
        }
      ]
    },
    {
      id: "onpage-seo-architecture",
      category: "On-Page SEO",
      readTime: "6 min read",
      level: "Beginner-Friendly",
      title: "On-Page SEO Architecture: Semantic Headings, Metadata & Intent",
      summary: "How to structure H1–H3 headings, place primary and supporting entities naturally, and write helpful content that satisfies both search engines and human readers.",
      keyTakeaways: [
        "Use exactly one descriptive H1 aligned with the page's core promise, followed by logical H2 and H3 subtopics.",
        "Avoid unnatural keyword repetition; aim for natural coverage (typically 0.8%–2.2% for primary terms) supported by related terminology.",
        "Include descriptive alt text on informative images and clear descriptive anchor text on internal links."
      ],
      sections: [
        {
          heading: "Structuring Pages for Scannability and Semantic Clarity",
          body: "Search engines parse heading hierarchies to understand topic boundaries. Treat H2 sections like mini-answers to the sub-questions a searcher naturally has after reading your introduction."
        },
        {
          heading: "Internal Linking as Topic Clustering",
          body: "Every guide or product page should link horizontally to closely related resources and vertically back to its category pillar. Descriptive anchor text helps Googlebot associate target URLs with the queries users actually type."
        }
      ]
    },
    {
      id: "technical-seo-checklist",
      category: "Technical SEO",
      readTime: "9 min read",
      level: "Technical",
      title: "Complete Technical SEO Audit: Canonicals, Robots.txt & Redirect Chains",
      summary: "A repeatable workflow to verify crawlability, prevent accidental de-indexing, eliminate redirect chains, and keep XML sitemaps synchronized with indexable URLs.",
      keyTakeaways: [
        "Only include HTTP 200, canonical, indexable URLs inside your XML sitemap.",
        "Never block a page in robots.txt if you are relying on a <meta name='robots' content='noindex'> tag to remove it from Google—Googlebot must crawl the page to see the noindex directive.",
        "Flatten multi-hop 301/302 chains (A -> B -> C) into direct single-hop redirects (A -> C)."
      ],
      sections: [
        {
          heading: "The Robots.txt vs. Noindex Trap",
          body: "One of the most common technical SEO mistakes is disallowing a folder in robots.txt while adding a noindex meta tag inside its pages. Because Googlebot is barred from fetching the HTML, it never reads the noindex tag and may still show the bare URL in search results."
        },
        {
          heading: "Canonical Hygiene Across Parameters",
          body: "E-commerce filters, tracking tags (?utm_source=), and pagination can spawn thousands of near-duplicate URLs. Self-referencing canonical tags on clean URLs preserve link equity and prevent crawl dilution."
        }
      ]
    },
    {
      id: "gsc-executive-reporting",
      category: "SEO Reporting",
      readTime: "5 min read",
      level: "Strategy",
      title: "Building Actionable Monthly SEO Reports from Search Console Data",
      summary: "Move beyond vanity traffic screenshots. Learn how to structure executive SEO summaries around non-branded growth, indexing health, and prioritized next-sprint actions.",
      keyTakeaways: [
        "Pair outcome metrics (Clicks, Impressions) with leading indicators (Average Position movement, Indexed URL ratio, Core Web Vitals pass rate).",
        "Separate 'High Performing' winners from 'Low Performing' decay pages so stakeholders know where effort goes next.",
        "Close every report with 3–5 concrete, owner-assigned optimization tasks tied to estimated impact."
      ],
      sections: [
        {
          heading: "What Stakeholders Actually Need to See",
          body: "Executives and clients rarely need a dump of 1,000 raw queries. A strong SEO report leads with period-over-period delta summary, highlights top visibility wins, calls out technical blockers like 404 spikes, and maps low-CTR opportunities directly to upcoming content or metadata updates."
        }
      ]
    }
  ];

  function parseCSVText(csvText, siteName) {
    var lines = csvText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter(function (l) {
      return l.trim().length > 0;
    });
    if (lines.length < 2) {
      throw new Error("CSV must include a header row and at least one data row.");
    }

    function splitCSVLine(line) {
      var result = [];
      var cur = "";
      var inQuotes = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (ch === '"') {
          inQuotes = !inQuotes;
        } else if (ch === "," && !inQuotes) {
          result.push(cur.trim());
          cur = "";
        } else {
          cur += ch;
        }
      }
      result.push(cur.trim());
      return result;
    }

    var headers = splitCSVLine(lines[0]).map(function (h) { return h.toLowerCase(); });
    var colIdx = {
      name: headers.findIndex(function (h) { return /query|keyword|page|url|top/.test(h); }),
      clicks: headers.findIndex(function (h) { return /click/.test(h); }),
      impressions: headers.findIndex(function (h) { return /impr/.test(h); }),
      ctr: headers.findIndex(function (h) { return /ctr/.test(h); }),
      position: headers.findIndex(function (h) { return /pos/.test(h); })
    };

    if (colIdx.name === -1) colIdx.name = 0;
    if (colIdx.clicks === -1) colIdx.clicks = 1;
    if (colIdx.impressions === -1) colIdx.impressions = 2;
    if (colIdx.ctr === -1) colIdx.ctr = 3;
    if (colIdx.position === -1) colIdx.position = 4;

    var queries = [];
    var pages = [];
    var totalClicks = 0;
    var totalImpr = 0;
    var posSum = 0;

    for (var r = 1; r < lines.length; r++) {
      var cols = splitCSVLine(lines[r]);
      if (cols.length < 2) continue;
      var label = cols[colIdx.name] || ("Item " + r);
      var clicks = parseFloat(String(cols[colIdx.clicks] || "0").replace(/[^0-9.-]/g, "")) || 0;
      var impr = parseFloat(String(cols[colIdx.impressions] || "0").replace(/[^0-9.-]/g, "")) || 0;
      var rawCtr = String(cols[colIdx.ctr] || "").replace("%", "").trim();
      var ctr = rawCtr ? parseFloat(rawCtr) : (impr > 0 ? +((clicks / impr) * 100).toFixed(2) : 0);
      var pos = parseFloat(String(cols[colIdx.position] || "10").replace(/[^0-9.-]/g, "")) || 10;

      totalClicks += clicks;
      totalImpr += impr;
      posSum += pos;

      if (/^https?:\/\//i.test(label) || label.indexOf("/") === 0) {
        var tier = ctr < 2.2 && impr > 500 ? "Needs CTR Boost" : (clicks >= 200 || pos <= 6 ? "High Performing" : "Low Performing");
        pages.push({
          url: label,
          title: label.replace(/^https?:\/\/[^/]+/, "") || "Homepage",
          metaDescription: "Imported from Search Console CSV export.",
          clicks: Math.round(clicks),
          impressions: Math.round(impr),
          ctr: +ctr.toFixed(2),
          position: +pos.toFixed(1),
          wordCount: 1200,
          status: 200,
          indexed: "Indexed",
          mobileUsable: true,
          lcp: "2.2s",
          cls: "0.05",
          inp: "150ms",
          tier: tier,
          issue: tier === "Needs CTR Boost" ? "Low CTR relative to impression share" : (tier === "Low Performing" ? "Low ranking visibility" : "None"),
          suggestion: tier === "Needs CTR Boost" ? "Optimize title tag & meta description to capture more clicks." : "Strengthen internal links and content depth."
        });
      } else {
        queries.push({
          query: label,
          clicks: Math.round(clicks),
          impressions: Math.round(impr),
          ctr: +ctr.toFixed(2),
          position: +pos.toFixed(1),
          intent: "Imported",
          device: "All",
          trend: "CSV"
        });
      }
    }

    if (queries.length === 0 && pages.length === 0) {
      throw new Error("No valid rows could be parsed from the CSV.");
    }

    var rowCount = queries.length + pages.length;
    var avgPos = +(posSum / Math.max(1, rowCount)).toFixed(1);
    var avgCtr = totalImpr > 0 ? +((totalClicks / totalImpr) * 100).toFixed(2) : 0;

    if (pages.length === 0) {
      pages = queries.slice(0, 6).map(function (q, idx) {
        var slug = q.query.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        var tier = q.ctr < 2.5 ? "Needs CTR Boost" : (q.position <= 6 ? "High Performing" : "Low Performing");
        return {
          url: "https://" + (siteName || "custom-site.com") + "/" + (slug || "page-" + (idx + 1)),
          title: q.query.replace(/\b\w/g, function (c) { return c.toUpperCase(); }),
          metaDescription: "Page derived from imported query '" + q.query + "'.",
          clicks: q.clicks,
          impressions: q.impressions,
          ctr: q.ctr,
          position: q.position,
          wordCount: 1400,
          status: 200,
          indexed: "Indexed",
          mobileUsable: true,
          lcp: "2.1s",
          cls: "0.04",
          inp: "145ms",
          tier: tier,
          issue: tier === "Needs CTR Boost" ? "Below-benchmark CTR for position" : "None",
          suggestion: "Align page H1 and title with '" + q.query + "' and add compelling CTA in meta description."
        };
      });
    }

    if (queries.length === 0) {
      queries = pages.slice(0, 6).map(function (p) {
        return {
          query: p.title.replace(/^\//, "").replace(/[-/]+/g, " ").trim() || "homepage",
          clicks: p.clicks,
          impressions: p.impressions,
          ctr: p.ctr,
          position: p.position,
          intent: "Imported",
          device: "All",
          trend: "CSV"
        };
      });
    }

    var dailyBaseClicks = Math.max(10, Math.round(totalClicks / 30));
    var dailyBaseImpr = Math.max(100, Math.round(totalImpr / 30));

    return {
      id: "custom-csv",
      name: siteName || "Imported GSC Property",
      category: "Custom Imported Search Console CSV",
      healthScore: avgCtr >= 3.5 ? 86 : 74,
      deltas: { clicks: "CSV", impressions: "CSV", ctr: avgCtr + "%", position: avgPos + " avg" },
      daily90: generateDailySeries(90, dailyBaseClicks, dailyBaseImpr, Math.max(1, avgCtr), Math.max(2, avgPos), 0.12),
      devices: [
        { device: "Mobile", clicks: Math.round(totalClicks * 0.62), impressions: Math.round(totalImpr * 0.64), ctr: avgCtr, position: avgPos, share: 64 },
        { device: "Desktop", clicks: Math.round(totalClicks * 0.34), impressions: Math.round(totalImpr * 0.32), ctr: +(avgCtr * 1.1).toFixed(2), position: Math.max(1, +(avgPos - 0.8).toFixed(1)), share: 32 },
        { device: "Tablet", clicks: Math.round(totalClicks * 0.04), impressions: Math.round(totalImpr * 0.04), ctr: avgCtr, position: avgPos, share: 4 }
      ],
      countries: [
        { country: "Imported Aggregate", clicks: Math.round(totalClicks), impressions: Math.round(totalImpr), ctr: avgCtr, position: avgPos }
      ],
      queries: queries,
      pages: pages,
      coverage: [
        { status: "Indexed & Valid (Estimated)", count: Math.max(pages.length, 12), type: "success", action: "Monitor imported URLs in URL Inspector" },
        { status: "CTR Optimization Candidates", count: pages.filter(function (p) { return p.tier === "Needs CTR Boost"; }).length, type: "warning", action: "Update titles & meta descriptions in SEO Optimizer" }
      ],
      isCustom: true
    };
  }

  var SearchPulseStore = {
    getAllProperties: function () {
      var list = Object.keys(PROPERTIES).map(function (k) { return PROPERTIES[k]; });
      var custom = this.getCustomProperty();
      if (custom) list.push(custom);
      return list;
    },
    getCustomProperty: function () {
      try {
        var raw = localStorage.getItem(STORAGE_KEY_CUSTOM);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },
    getActivePropertyId: function () {
      try {
        var id = localStorage.getItem(STORAGE_KEY_PROP);
        if (id === "custom-csv" && this.getCustomProperty()) return id;
        if (id && PROPERTIES[id]) return id;
      } catch (e) {}
      return "techpulse-blog.com";
    },
    setActivePropertyId: function (id) {
      try { localStorage.setItem(STORAGE_KEY_PROP, id); } catch (e) {}
    },
    getActiveProperty: function () {
      var id = this.getActivePropertyId();
      if (id === "custom-csv") {
        var c = this.getCustomProperty();
        if (c) return c;
      }
      return PROPERTIES[id] || PROPERTIES["techpulse-blog.com"];
    },
    importCSV: function (csvText, siteName) {
      var dataset = parseCSVText(csvText, siteName);
      try {
        localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(dataset));
        localStorage.setItem(STORAGE_KEY_PROP, "custom-csv");
      } catch (e) {}
      return dataset;
    },
    clearCustomCSV: function () {
      try {
        localStorage.removeItem(STORAGE_KEY_CUSTOM);
        localStorage.setItem(STORAGE_KEY_PROP, "techpulse-blog.com");
      } catch (e) {}
    },
    getGuides: function () {
      return SEO_GUIDES;
    },
    computeSummary: function (prop, days) {
      var slice = prop.daily90.slice(-(days || 28));
      var clicks = 0;
      var impr = 0;
      var posSum = 0;
      for (var i = 0; i < slice.length; i++) {
        clicks += slice[i].clicks;
        impr += slice[i].impressions;
        posSum += slice[i].position;
      }
      var ctr = impr > 0 ? +((clicks / impr) * 100).toFixed(2) : 0;
      var pos = slice.length > 0 ? +(posSum / slice.length).toFixed(1) : 0;
      return { clicks: clicks, impressions: impr, ctr: ctr, position: pos, series: slice };
    }
  };

  global.SearchPulseStore = SearchPulseStore;
})(window);
