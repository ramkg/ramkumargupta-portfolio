import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_ARTICLES,
  CAREER_HISTORY,
  EVENT_SEQUENCE_STEPS,
  FIELD_NOTES,
  PUBLISHED_PATHS,
  RESOLVE_AI_RESULTS,
  SITE,
} from '@/content/portfolio';
import {
  PERSON_ID,
  SITE_NAME,
  WEBSITE_ID,
  buildArticleJsonLd,
  buildArticleMetadata,
  buildHomeJsonLd,
  buildHomeMetadata,
  buildSiteJsonLd,
  serializeJsonLd,
} from '@/lib/seo';

const LEGACY_HANDLE = ['ram', '786'].join('');
const ROOT = path.resolve(__dirname, '..', '..');

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const sig = buf.subarray(0, 8).toString('hex');
  expect(sig).toBe('89504e470d0a1a0a');
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function collectSourceFiles(dirs: string[]): string[] {
  const files: string[] = [];
  for (const dir of dirs) {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    const walk = (current: string) => {
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(ts|tsx|css|md|txt|json)$/.test(entry.name)) {
          files.push(full);
        }
      }
    };
    walk(abs);
  }
  return files;
}

describe('Portfolio content integrity and confidentiality gates', () => {
  it('publishes only approved routes with unique titles, descriptions, and canonical URLs', () => {
    const homeMeta = buildHomeMetadata();
    const titles = new Set<string>([String(homeMeta.title)]);
    const descriptions = new Set<string>([String(homeMeta.description)]);
    const canonicals = new Set<string>([String(homeMeta.alternates?.canonical)]);

    expect(homeMeta.alternates?.canonical).toBe('https://www.ramkg.dev/');

    for (const article of ALL_ARTICLES) {
      const meta = buildArticleMetadata(article);
      titles.add(String(meta.title));
      descriptions.add(String(meta.description));
      canonicals.add(String(meta.alternates?.canonical));
      expect(String(meta.alternates?.canonical)).toBe(
        `https://www.ramkg.dev${article.seo.path}`,
      );
      expect(String(meta.alternates?.canonical).endsWith('/')).toBe(false);
    }

    expect(titles.size).toBe(PUBLISHED_PATHS.length);
    expect(descriptions.size).toBe(PUBLISHED_PATHS.length);
    expect(canonicals.size).toBe(PUBLISHED_PATHS.length);
  });

  it('has valid decoded 1200x630 PNG social previews under 500 KB for all published routes', () => {
    const images = [
      SITE.seo.socialImage,
      ...ALL_ARTICLES.map((a) => a.seo.socialImage),
    ];

    expect(SITE.seo.socialImage).toBe('/og-image.png');

    for (const rel of images) {
      const filePath = path.join(ROOT, 'public', rel.replace(/^\//, ''));
      expect(fs.existsSync(filePath)).toBe(true);
      const stat = fs.statSync(filePath);
      expect(stat.size).toBeGreaterThan(1024);
      expect(stat.size).toBeLessThan(500 * 1024);
      const dims = readPngDimensions(filePath);
      expect(dims).toEqual({ width: 1200, height: 630 });
    }

    const homeMeta = buildHomeMetadata();
    const ogImages = Array.isArray(homeMeta.openGraph?.images)
      ? homeMeta.openGraph.images
      : [];
    expect(ogImages).toHaveLength(1);
    expect(ogImages[0]).toMatchObject({
      url: 'https://www.ramkg.dev/og-image.png',
      secureUrl: 'https://www.ramkg.dev/og-image.png',
      width: 1200,
      height: 630,
      type: 'image/png',
    });
  });

  it('contains zero outdated resume files, placeholders, solicitation, or withheld claims in public source', () => {
    expect(
      fs.existsSync(path.join(ROOT, 'public', 'Ramkumar_Gupta_Resume.pdf')),
    ).toBe(false);
    expect(fs.existsSync(path.join(ROOT, 'public', 'robots.txt'))).toBe(false);
    expect(SITE.approvedResumeUrl).toBeNull();

    const forbidden = [
      'your-domain.com',
      'builtbyram.dev',
      LEGACY_HANDLE,
      'Hire Me',
      'Available for work',
      'Book a call',
      'Available for consulting',
      'open to Lead/Principal roles and consulting',
      '9930769851',
      '₹0.02',
      '500+ Enterprise',
      '2TB+',
      '$300K',
      '84,000+',
      '1B+ annual',
      '33.4%',
      'SingleStore',
      'key-collision',
      'OpenTelemetry',
      'Backstage',
    ];

    const files = collectSourceFiles(['app', 'components', 'content', 'lib']);
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      for (const term of forbidden) {
        expect(
          content.toLowerCase().includes(term.toLowerCase()),
          `Forbidden term "${term}" found in ${path.relative(ROOT, file)}`,
        ).toBe(false);
      }
    }
  });

  it('preserves mathematically valid synthetic event-order state transitions', () => {
    expect(EVENT_SEQUENCE_STEPS).toHaveLength(4);
    expect(EVENT_SEQUENCE_STEPS[0]).toMatchObject({
      totalPicked: 0,
      latestTemp: '—',
    });
    expect(EVENT_SEQUENCE_STEPS[1]).toMatchObject({
      totalPicked: 2,
      latestTemp: '4 °C',
      lastSeq: '42',
    });
    // Retry must not double-count
    expect(EVENT_SEQUENCE_STEPS[2]).toMatchObject({
      totalPicked: 2,
      latestTemp: '4 °C',
      lastSeq: '42',
    });
    // Late unique event adds +1 carton without regressing temperature
    expect(EVENT_SEQUENCE_STEPS[3]).toMatchObject({
      totalPicked: 3,
      latestTemp: '4 °C',
      lastSeq: '42',
    });
  });

  it('matches saved ResolveAI ablation metrics and career progression', () => {
    expect(RESOLVE_AI_RESULTS).toEqual([
      { setup: 'Vectors', recallAt5: '0.9524', ndcgAt5: '0.8813', meanTime: '173 ms' },
      { setup: 'Hybrid', recallAt5: '1.0000', ndcgAt5: '0.9600', meanTime: '173 ms' },
      { setup: 'Full pipeline', recallAt5: '1.0000', ndcgAt5: '0.9739', meanTime: '824 ms' },
    ]);

    const quantiphi = CAREER_HISTORY.find((c) => c.company === 'Quantiphi');
    expect(quantiphi?.role).toBe(
      'Full Stack Developer to Associate Technical Architect',
    );
    expect(CAREER_HISTORY.map((c) => c.company)).toEqual([
      'Chargebee',
      '7-Eleven',
      'Quantiphi',
      'Servify',
      'Accion Labs',
    ]);

    for (const note of FIELD_NOTES) {
      expect(PUBLISHED_PATHS).toContain(note.href);
    }
  });

  it('produces valid JSON-LD structured data for site graph, home, and all articles', () => {
    const site = buildSiteJsonLd();
    expect(site['@graph']).toHaveLength(2);

    const [website, person] = site['@graph'];
    expect(website['@type']).toBe('WebSite');
    expect(website['@id']).toBe(WEBSITE_ID);
    expect(website.name).toBe(SITE_NAME);
    expect(website.alternateName).toEqual(
      expect.arrayContaining(['Ramkumar Gupta', 'ramkg']),
    );
    expect(website.publisher).toEqual({ '@id': PERSON_ID });

    expect(person['@type']).toBe('Person');
    expect(person['@id']).toBe(PERSON_ID);
    expect(person.name).toBe('Ramkumar Gupta');
    expect(person.jobTitle).toBe('Lead Software Engineer');
    expect(person.worksFor).toEqual({
      '@type': 'Organization',
      name: 'Chargebee',
    });
    expect(person.alumniOf).toEqual(
      expect.arrayContaining([
        { '@type': 'Organization', name: '7-Eleven Global Solution Centre' },
        { '@type': 'Organization', name: 'Quantiphi' },
      ]),
    );
    expect(person.alternateName).toEqual(
      expect.arrayContaining(['Ram Kumar Gupta', 'ramkg', 'RamKG', 'Ram Gupta']),
    );
    expect(person.sameAs).toEqual([
      'https://www.linkedin.com/in/ramkumar-gupta/',
      'https://github.com/ramkg',
    ]);
    expect(person.homeLocation).toEqual({ '@type': 'Country', name: 'India' });
    expect(person.image).toBe('https://www.ramkg.dev/og-image.png');

    expect(serializeJsonLd({ x: '</script>' })).not.toContain('<');
    expect(serializeJsonLd({ x: '</script>' })).toContain('\\u003c/script>');

    const home = buildHomeJsonLd();
    expect(home['@type']).toBe('ProfilePage');
    expect(home.mainEntity).toEqual({ '@id': PERSON_ID });
    expect(home.isPartOf).toEqual({ '@id': WEBSITE_ID });

    for (const article of ALL_ARTICLES) {
      const ld = buildArticleJsonLd(article);
      expect(ld['@type']).toBe('Article');
      expect(ld.author).toEqual({ '@id': PERSON_ID });
      expect(ld.mainEntityOfPage).toBe(
        `https://www.ramkg.dev${article.seo.path}`,
      );
    }
  });

  it('publishes a concise, strictly factual public/llms.txt', () => {
    const llmsPath = path.join(ROOT, 'public', 'llms.txt');
    expect(fs.existsSync(llmsPath)).toBe(true);
    const content = fs.readFileSync(llmsPath, 'utf8');
    const lineCount = content.trimEnd().split(/\r?\n/).length;
    expect(lineCount).toBeLessThan(40);
    expect(content).toContain('https://www.ramkg.dev/');
    expect(content).toContain('https://github.com/ramkg');
    expect(content).toContain('https://www.linkedin.com/in/ramkumar-gupta/');
    expect(content).toContain('ts-agent-eval-bench');
    expect(content).toContain('resolve-ai');
    expect(content.toLowerCase()).not.toContain(LEGACY_HANDLE);
    expect(content.toLowerCase()).not.toContain('chennai');
    expect(content).not.toContain(SITE.email);
  });
});
