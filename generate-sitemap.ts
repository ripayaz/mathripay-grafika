import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TOPICS } from './src/data/topics.ts';

export interface SitemapRoute {
  path: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
}

export interface ExtractedAppRoutes {
  allDeclaredPaths: string[];
  publicStaticPaths: string[];
  dynamicPatterns: string[];
  disallowedPaths: string[];
}

export const DEFAULT_SITE_URL = 'https://mathripay-grafika-c138.vercel.app';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_APP_TSX_PATH = path.resolve(__dirname, 'src', 'App.tsx');

const PRIVATE_ROUTE_PATTERN = /^\/(masuk|daftar|akun|admin|pengunjung|kelola-studio-rifai)(\/|$)/i;

const ROUTE_SEO_DEFAULTS: Record<string, { changefreq: SitemapRoute['changefreq']; priority: string }> = {
  '/': { changefreq: 'weekly', priority: '1.0' },
  '/materi': { changefreq: 'weekly', priority: '0.9' },
  '/plotter': { changefreq: 'monthly', priority: '0.9' },
  '/kalkulator': { changefreq: 'monthly', priority: '0.9' },
  '/latihan': { changefreq: 'monthly', priority: '0.9' },
  '/rumus': { changefreq: 'monthly', priority: '0.9' },
  '/metodologi': { changefreq: 'monthly', priority: '0.8' },
  '/layanan': { changefreq: 'weekly', priority: '0.8' },
  '/progres': { changefreq: 'monthly', priority: '0.7' },
};

const FALLBACK_PUBLIC_ROUTES = Object.keys(ROUTE_SEO_DEFAULTS);
const FALLBACK_PRIVATE_ROUTES = ['/masuk', '/daftar', '/kelola-studio-rifai'];
const DEFENSIVE_DISALLOW_PATHS = ['/pengunjung', '/admin', '/akun', '/api/'];

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function normalizeBaseUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || DEFAULT_SITE_URL).trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(trimmed) ? trimmed : DEFAULT_SITE_URL;
}

function normalizeRoutePath(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed === '*') return trimmed;
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (withLeadingSlash === '/') return '/';
  return withLeadingSlash.replace(/\/+$/, '');
}

/**
 * Dynamically reads `src/App.tsx` and extracts all `<Route path="..." />` entries
 * (excluding catch-all `*`), categorizing them into public static routes,
 * dynamic parameterized routes (e.g. `/materi/:id`), and private/non-indexable routes.
 */
export function extractAppRoutes(appTsxPath = DEFAULT_APP_TSX_PATH): ExtractedAppRoutes {
  let source = '';
  try {
    source = fs.readFileSync(appTsxPath, 'utf-8');
  } catch {
    return {
      allDeclaredPaths: [...FALLBACK_PUBLIC_ROUTES, '/materi/:id', ...FALLBACK_PRIVATE_ROUTES],
      publicStaticPaths: [...FALLBACK_PUBLIC_ROUTES],
      dynamicPatterns: ['/materi/:id'],
      disallowedPaths: Array.from(new Set([...FALLBACK_PRIVATE_ROUTES, ...DEFENSIVE_DISALLOW_PATHS])),
    };
  }

  // Strip block comments and full-line comments before scanning JSX <Route ...> tags
  const cleaned = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

  const declaredPaths: string[] = [];
  const seenDeclared = new Set<string>();

  const routeTagRegex = /<Route\b([^>]*?)\/?>/g;
  let tagMatch: RegExpExecArray | null;
  while ((tagMatch = routeTagRegex.exec(cleaned)) !== null) {
    const attrs = tagMatch[1] || '';
    const pathMatch = attrs.match(/\bpath\s*=\s*(?:"([^"]+)"|'([^']+)'|\{\s*["']([^"']+)["']\s*\})/);
    const rawPath = pathMatch?.[1] ?? pathMatch?.[2] ?? pathMatch?.[3];
    if (!rawPath) continue;

    const normalized = normalizeRoutePath(rawPath);
    if (!normalized || normalized === '*' || normalized === '/*') continue;

    if (!seenDeclared.has(normalized)) {
      seenDeclared.add(normalized);
      declaredPaths.push(normalized);
    }
  }

  if (declaredPaths.length === 0) {
    return {
      allDeclaredPaths: [...FALLBACK_PUBLIC_ROUTES, '/materi/:id', ...FALLBACK_PRIVATE_ROUTES],
      publicStaticPaths: [...FALLBACK_PUBLIC_ROUTES],
      dynamicPatterns: ['/materi/:id'],
      disallowedPaths: Array.from(new Set([...FALLBACK_PRIVATE_ROUTES, ...DEFENSIVE_DISALLOW_PATHS])),
    };
  }

  const publicStaticPaths: string[] = [];
  const dynamicPatterns: string[] = [];
  const disallowedSet = new Set<string>();

  for (const routePath of declaredPaths) {
    if (PRIVATE_ROUTE_PATTERN.test(routePath)) {
      disallowedSet.add(routePath);
      continue;
    }
    if (routePath.includes(':')) {
      dynamicPatterns.push(routePath);
      continue;
    }
    publicStaticPaths.push(routePath);
  }

  for (const defensivePath of DEFENSIVE_DISALLOW_PATHS) {
    disallowedSet.add(defensivePath);
  }

  return {
    allDeclaredPaths: declaredPaths,
    publicStaticPaths,
    dynamicPatterns,
    disallowedPaths: Array.from(disallowedSet),
  };
}

function expandDynamicRoute(pattern: string): SitemapRoute[] {
  if (pattern === '/materi/:id') {
    return TOPICS.map((topic) => ({
      path: `/materi/${topic.id}`,
      changefreq: 'monthly',
      priority: '0.8',
    }));
  }
  return [];
}

export function getSitemapRoutes(appTsxPath = DEFAULT_APP_TSX_PATH): SitemapRoute[] {
  const { publicStaticPaths, dynamicPatterns } = extractAppRoutes(appTsxPath);
  const seen = new Set<string>();
  const routes: SitemapRoute[] = [];

  for (const routePath of publicStaticPaths) {
    if (seen.has(routePath)) continue;
    seen.add(routePath);
    const meta = ROUTE_SEO_DEFAULTS[routePath] ?? { changefreq: 'monthly' as const, priority: '0.8' };
    routes.push({
      path: routePath,
      changefreq: meta.changefreq,
      priority: meta.priority,
    });
  }

  for (const pattern of dynamicPatterns) {
    for (const expanded of expandDynamicRoute(pattern)) {
      if (seen.has(expanded.path)) continue;
      seen.add(expanded.path);
      routes.push(expanded);
    }
  }

  return routes;
}

export function generateSitemapXml(
  baseUrl?: string,
  lastmodDate?: string,
  appTsxPath = DEFAULT_APP_TSX_PATH
): string {
  const base = normalizeBaseUrl(baseUrl);
  const lastmod = lastmodDate || new Date().toISOString().slice(0, 10);
  const routes = getSitemapRoutes(appTsxPath);

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...routes.map(
      (route) =>
        `  <url><loc>${escapeXml(`${base}${route.path}`)}</loc><lastmod>${lastmod}</lastmod><changefreq>${route.changefreq}</changefreq><priority>${route.priority}</priority></url>`
    ),
    '</urlset>',
  ];

  return `${lines.join('\n')}\n`;
}

export function generateRobotsTxt(
  baseUrl?: string,
  appTsxPath = DEFAULT_APP_TSX_PATH
): string {
  const base = normalizeBaseUrl(baseUrl);
  const { publicStaticPaths, dynamicPatterns, disallowedPaths } = extractAppRoutes(appTsxPath);

  const explicitAllows: string[] = ['/'];
  for (const routePath of publicStaticPaths) {
    if (routePath !== '/' && !explicitAllows.includes(routePath)) {
      explicitAllows.push(routePath);
    }
  }
  for (const pattern of dynamicPatterns) {
    const prefix = pattern.split(':')[0];
    if (prefix && prefix !== '/' && !explicitAllows.includes(prefix)) {
      explicitAllows.push(prefix);
    }
  }

  const allowLines = explicitAllows.map((p) => `Allow: ${p}`);
  const disallowLines = disallowedPaths.map((p) => `Disallow: ${p}`);
  const imageDisallowLines = disallowedPaths
    .filter((p) => p !== '/masuk' && p !== '/daftar' && p !== '/akun')
    .map((p) => `Disallow: ${p}`);

  return [
    'User-agent: Googlebot',
    ...allowLines,
    'Allow: /favicon.ico',
    'Allow: /favicon.svg',
    'Allow: /favicon-48x48.png',
    'Allow: /favicon-96x96.png',
    'Allow: /favicon-144x144.png',
    'Allow: /pwa-192x192.png',
    'Allow: /pwa-512x512.png',
    ...disallowLines,
    '',
    'User-agent: Googlebot-Image',
    'Allow: /',
    'Allow: /favicon.ico',
    'Allow: /favicon.svg',
    'Allow: /favicon-48x48.png',
    'Allow: /favicon-96x96.png',
    'Allow: /favicon-144x144.png',
    'Allow: /pwa-192x192.png',
    'Allow: /pwa-512x512.png',
    ...imageDisallowLines,
    '',
    'User-agent: *',
    ...allowLines,
    ...disallowLines,
    '',
    `Sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n');
}

function parseCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  const prefixed = process.argv.find((arg) => arg.startsWith(`${flag}=`));
  if (prefixed) {
    return prefixed.slice(flag.length + 1);
  }
  return undefined;
}

const isDirectExecution =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  const envAppUrl =
    process.env.APP_URL && !/ais-dev-/i.test(process.env.APP_URL) ? process.env.APP_URL : undefined;
  const hostPlatformUrl =
    process.env.RENDER_EXTERNAL_URL ||
    process.env.URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined) ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ||
    (process.env.RAILWAY_PUBLIC_DOMAIN
      ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
      : undefined) ||
    (process.env.KOYEB_PUBLIC_DOMAIN ? `https://${process.env.KOYEB_PUBLIC_DOMAIN}` : undefined);
  const baseUrl = normalizeBaseUrl(
    parseCliArg('--url') ||
      process.env.PUBLIC_URL ||
      process.env.SITE_URL ||
      hostPlatformUrl ||
      envAppUrl ||
      DEFAULT_SITE_URL
  );
  const appTsxPath = path.resolve(
    __dirname,
    parseCliArg('--app') || path.join('src', 'App.tsx')
  );
  const outPath = path.resolve(
    __dirname,
    parseCliArg('--out') || path.join('public', 'sitemap.xml')
  );
  const robotsOutPath = parseCliArg('--robots-out')
    ? path.resolve(__dirname, parseCliArg('--robots-out')!)
    : path.resolve(path.dirname(outPath), 'robots.txt');

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.mkdirSync(path.dirname(robotsOutPath), { recursive: true });

  const extracted = extractAppRoutes(appTsxPath);
  const routes = getSitemapRoutes(appTsxPath);
  const xml = generateSitemapXml(baseUrl, undefined, appTsxPath);
  const robots = generateRobotsTxt(baseUrl, appTsxPath);

  fs.writeFileSync(outPath, xml, 'utf-8');
  fs.writeFileSync(robotsOutPath, robots, 'utf-8');

  console.log(
    `Generated ${routes.length} URLs (from ${extracted.allDeclaredPaths.length} App.tsx routes) -> ${path.relative(__dirname, outPath)} & ${path.relative(__dirname, robotsOutPath)} (${baseUrl})`
  );
}
