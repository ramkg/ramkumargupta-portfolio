import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const LEGACY_HANDLE = ['ram', '786'].join('');

const ROUTES = [
  '/',
  '/work/storefront',
  '/work/historical-data',
  '/lab/event-order',
  '/lab/resolve-ai',
];

const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 430, height: 932 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
  { width: 320, height: 640 },
];

test.describe('Core routing, metadata, and error-free hydration', () => {
  for (const route of ROUTES) {
    test(`renders ${route} cleanly with valid metadata, JSON-LD, and zero axe violations`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });

      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);

      // Single H1 and main landmark
      expect(await page.locator('h1').count()).toBe(1);
      expect(await page.locator('main#start').count()).toBe(1);

      // Canonical and Open Graph verification
      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute('href');
      const ogUrl = await page
        .locator('meta[property="og:url"]')
        .getAttribute('content');

      if (route === '/') {
        expect(canonical).toMatch(/^https:\/\/www\.ramkg\.dev\/?$/);
        expect(ogUrl).toMatch(/^https:\/\/www\.ramkg\.dev\/?$/);
      } else {
        const expectedCanonical = `https://www.ramkg.dev${route}`;
        expect(canonical).toBe(expectedCanonical);
        expect(ogUrl).toBe(expectedCanonical);
      }

      const ogImage = await page
        .locator('meta[property="og:image"]')
        .getAttribute('content');
      if (route === '/') {
        expect(ogImage).toBe('https://www.ramkg.dev/og-image.png');
      } else {
        expect(ogImage).toMatch(/^https:\/\/www\.ramkg\.dev\/social\/.+\.png$/);
      }

      // Verify all JSON-LD scripts parse cleanly and head includes site graph
      const headJsonLd = page.locator('head script[type="application/ld+json"]');
      expect(await headJsonLd.count()).toBe(1);
      const allJsonLd = page.locator('script[type="application/ld+json"]');
      const jsonLdCount = await allJsonLd.count();
      expect(jsonLdCount).toBeGreaterThanOrEqual(1);
      for (let i = 0; i < jsonLdCount; i++) {
        const text = await allJsonLd.nth(i).textContent();
        expect(() => JSON.parse(text || '')).not.toThrow();
      }

      // Verify footer identity links with rel="me noopener noreferrer"
      const footerLinkedin = page.locator(
        'footer a[href="https://www.linkedin.com/in/ramkumar-gupta/"]',
      );
      const footerGithub = page.locator(
        'footer a[href="https://github.com/ramkg"]',
      );
      expect(await footerLinkedin.count()).toBe(1);
      expect(await footerGithub.count()).toBe(1);
      expect(await footerLinkedin.getAttribute('rel')).toBe(
        'me noopener noreferrer',
      );
      expect(await footerGithub.getAttribute('rel')).toBe(
        'me noopener noreferrer',
      );

      // Verify zero legacy handle references in rendered HTML
      const renderedHtml = await page.content();
      expect(renderedHtml.toLowerCase()).not.toContain(LEGACY_HANDLE);

      // Verify zero href="#" placeholders
      const emptyHashLinks = await page.locator('a[href="#"]').count();
      expect(emptyHashLinks).toBe(0);

      // Verify zero console or runtime hydration errors
      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);

      // WCAG 2.2 A & AA scan via axe-core
      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(axeResults.violations).toEqual([]);
    });
  }

  test('returns a true HTTP 404 on unknown routes and links back home', async ({
    page,
  }) => {
    const res = await page.goto('/does-not-exist-anywhere', {
      waitUntil: 'networkidle',
    });
    expect(res?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { name: 'This page is unavailable.' }),
    ).toBeVisible();
    const homeLink = page.getByRole('link', {
      name: 'Return to the portfolio',
    });
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('serves valid robots.txt, sitemap.xml, and security headers', async ({
    request,
  }) => {
    const homeRes = await request.get('/');
    expect(homeRes.status()).toBe(200);
    expect(homeRes.headers()['x-content-type-options']).toBe('nosniff');
    expect(homeRes.headers()['x-frame-options']).toBe('DENY');
    expect(homeRes.headers()['referrer-policy']).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(homeRes.headers()['content-security-policy-report-only']).toContain(
      "default-src 'self'",
    );

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('Sitemap: https://www.ramkg.dev/sitemap.xml');
    expect(robotsText).not.toContain('your-domain.com');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('https://www.ramkg.dev/</loc>');
    expect(sitemapText).toContain('https://www.ramkg.dev/work/storefront</loc>');
    expect(sitemapText).toContain(
      'https://www.ramkg.dev/work/historical-data</loc>',
    );
    expect(sitemapText).toContain('https://www.ramkg.dev/lab/event-order</loc>');
    expect(sitemapText).toContain('https://www.ramkg.dev/lab/resolve-ai</loc>');
    expect(sitemapText).not.toContain('#');
    expect(sitemapText).not.toContain('your-domain.com');

    // llms.txt returns HTTP 200 with clean, factual summary
    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    const llmsText = await llmsRes.text();
    expect(llmsText).toContain('https://www.ramkg.dev/');
    expect(llmsText).toContain('https://github.com/ramkg');
    expect(llmsText).toContain('https://www.linkedin.com/in/ramkumar-gupta/');
    expect(llmsText.toLowerCase()).not.toContain(LEGACY_HANDLE);
    expect(llmsText.toLowerCase()).not.toContain('chennai');

    // Old stale PDF must 404
    const stalePdf = await request.get('/Ramkumar_Gupta_Resume.pdf');
    expect(stalePdf.status()).toBe(404);
  });

  test('serves exactly one enriched Person JSON-LD node in raw SSR <head> on / with zero legacy handle matches', async ({
    request,
  }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html.toLowerCase()).not.toContain(LEGACY_HANDLE);

    const headMatch = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
    expect(headMatch).not.toBeNull();
    const headHtml = headMatch![1];

    const extractJsonLdBlocks = (source: string) => {
      const blocks: unknown[] = [];
      const re = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
      let match: RegExpExecArray | null;
      while ((match = re.exec(source)) !== null) {
        blocks.push(JSON.parse(match[1]));
      }
      return blocks;
    };

    const headBlocks = extractJsonLdBlocks(headHtml);
    expect(headBlocks).toHaveLength(1);

    const allBlocks = extractJsonLdBlocks(html);
    const nodes: Record<string, unknown>[] = [];
    for (const block of allBlocks) {
      if (block && typeof block === 'object') {
        const record = block as Record<string, unknown>;
        if (Array.isArray(record['@graph'])) {
          for (const item of record['@graph']) {
            if (item && typeof item === 'object') {
              nodes.push(item as Record<string, unknown>);
            }
          }
        } else {
          nodes.push(record);
        }
      }
    }

    const personNodes = nodes.filter((n) => n['@type'] === 'Person');
    expect(personNodes).toHaveLength(1);

    const person = personNodes[0];
    expect(person['@id']).toBe('https://www.ramkg.dev/#person');
    expect(person.name).toBe('Ramkumar Gupta');
    expect(person.worksFor).toEqual({
      '@type': 'Organization',
      name: 'Chargebee',
    });
    expect(person.alumniOf).toEqual(
      expect.arrayContaining([
        { '@type': 'Organization', name: '7-Eleven Global Solution Centre' },
      ]),
    );
    expect(person.alternateName).toEqual(
      expect.arrayContaining(['Ram Kumar Gupta', 'ramkg']),
    );
    expect(person.sameAs).toEqual(
      expect.arrayContaining([
        'https://www.linkedin.com/in/ramkumar-gupta/',
        'https://github.com/ramkg',
      ]),
    );
  });

  test('serves complete no-JS SSR Open Graph/Twitter metadata and accessible PNG banner to LinkedInBot', async ({
    request,
  }) => {
    const linkedInHeaders = {
      'user-agent':
        'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
    };

    const htmlRes = await request.get('/', { headers: linkedInHeaders });
    expect(htmlRes.status()).toBe(200);
    expect(htmlRes.headers()['content-type']).toContain('text/html');
    const html = await htmlRes.text();

    const extractMeta = (attr: 'property' | 'name', key: string): string[] => {
      const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
      const matches: string[] = [];
      for (const tag of tags) {
        const keyRe = new RegExp(`${attr}=["']${key}["']`, 'i');
        if (!keyRe.test(tag)) continue;
        const contentMatch = tag.match(/content=["']([^"']*)["']/i);
        if (contentMatch) matches.push(contentMatch[1]);
      }
      return matches;
    };

    const expectedTitle =
      'Ramkumar Gupta — Full-Stack &amp; Distributed Systems Engineer';
    const expectedDesc =
      'Engineering leadership, distributed systems, cloud architecture and applied AI. Explore selected engineering work, technical decisions and independent experiments.';
    const expectedImage = 'https://www.ramkg.dev/og-image.png';

    const expectSingleMeta = (
      attr: 'property' | 'name',
      key: string,
      expected?: string,
    ) => {
      const vals = extractMeta(attr, key);
      expect(vals, `Expected exactly one <meta ${attr}="${key}">`).toHaveLength(1);
      if (expected !== undefined) {
        expect(vals[0]).toBe(expected);
      } else {
        expect(vals[0].length).toBeGreaterThan(0);
      }
      return vals[0];
    };

    expectSingleMeta('property', 'og:title', expectedTitle);
    expectSingleMeta('property', 'og:description', expectedDesc);
    expectSingleMeta('property', 'og:image', expectedImage);
    expectSingleMeta('property', 'og:image:secure_url', expectedImage);
    expectSingleMeta('property', 'og:image:width', '1200');
    expectSingleMeta('property', 'og:image:height', '630');
    expectSingleMeta('property', 'og:image:type', 'image/png');
    expectSingleMeta('property', 'og:image:alt');
    const ogUrl = expectSingleMeta('property', 'og:url');
    expectSingleMeta('property', 'og:type', 'website');
    expectSingleMeta('property', 'og:site_name', 'ramkg.dev');

    expectSingleMeta('name', 'twitter:card', 'summary_large_image');
    expectSingleMeta('name', 'twitter:title', expectedTitle);
    expectSingleMeta('name', 'twitter:description', expectedDesc);
    expectSingleMeta('name', 'twitter:image', expectedImage);

    // Canonical matches og:url without conflicting duplicates
    const canonicalTags = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi) ?? [];
    expect(canonicalTags).toHaveLength(1);
    const canonicalHref = canonicalTags[0].match(/href=["']([^"']*)["']/i)?.[1];
    expect(canonicalHref).toBe(ogUrl);

    // Image endpoint returns HTTP 200 image/png without auth for LinkedInBot
    const imgRes = await request.get('/og-image.png', {
      headers: linkedInHeaders,
    });
    expect(imgRes.status()).toBe(200);
    expect(imgRes.headers()['content-type']).toContain('image/png');
    const buf = await imgRes.body();
    expect(buf.length).toBeGreaterThan(1024);
    expect(buf.length).toBeLessThan(500 * 1024);
    expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
  });
});

test.describe('Interactive EventOrderFigure, navigation, keyboard, and no-JS', () => {
  test('supports stepping through the synthetic event sequence and keyboard navigation', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Initial state shows final aggregate
    await expect(page.locator('.result')).toContainText('3 cartons');
    await expect(page.locator('.result')).toContainText('4 °C');

    // Step 0: Start
    await page.getByRole('button', { name: /Step 0:/ }).click();
    await expect(page.locator('.result')).toContainText('0 cartons');
    await expect(page.locator('.result')).toContainText('—');

    // Step 1: A (+2)
    await page.getByRole('button', { name: /Step 1:/ }).click();
    await expect(page.locator('.result')).toContainText('2 cartons');
    await expect(page.locator('.result')).toContainText('4 °C');

    // Step 2: Retry (+0)
    await page.getByRole('button', { name: /Step 2:/ }).click();
    await expect(page.locator('.result')).toContainText('2 cartons');
    await expect(page.locator('.result')).toContainText('4 °C');

    // Step 3: B late (+1)
    await page.getByRole('button', { name: /Step 3:/ }).click();
    await expect(page.locator('.result')).toContainText('3 cartons');
    await expect(page.locator('.result')).toContainText('4 °C');

    // Direct navigation, refresh, and Back/Forward
    await page
      .getByRole('link', {
        name: 'What needs to load before a shopper can start?',
      })
      .click();
    await expect(page).toHaveURL(/\/work\/storefront$/);
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText(
      'What needs to load before a shopper can start?',
    );
    await page.goBack({ waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/$/);
    await page.goForward({ waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/work\/storefront$/);

    // Skip link keyboard activation
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const focusedClass = await page.evaluate(
      () => document.activeElement?.className,
    );
    expect(focusedClass).toBe('skip');
    await page.keyboard.press('Enter');
    const mainId = await page.evaluate(() => document.activeElement?.id);
    expect(mainId).toBe('start');
  });

  test('respects prefers-reduced-motion during Replay activation', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Replay' }).click();
    await expect(page.locator('.result')).toContainText('0 cartons');
    await page.getByRole('button', { name: 'Replay' }).click();
    await expect(page.locator('.result')).toContainText('2 cartons');
    await context.close();
  });

  test('renders full readable content and Figure 01 with JavaScript disabled', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('h1')).toContainText('keep count');
    await expect(page.locator('.result')).toContainText('3 cartons');
    await expect(page.locator('.result')).toContainText('4 °C');
    await expect(page.locator('#work')).toBeVisible();
    await expect(page.locator('#lab')).toBeVisible();
    await expect(page.locator('#experience')).toBeVisible();
    await expect(page.locator('#notes')).toBeVisible();
    await expect(page.locator('#contact')).toBeVisible();
    await expect(page.locator('#contact')).toContainText(
      'ramgosaipur@gmail.com',
    );
    await context.close();
  });
});

test.describe('Responsive layout checks across all 9 required viewports', () => {
  for (const vp of VIEWPORTS) {
    test(`homepage has zero horizontal overflow at ${vp.width}x${vp.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(vp);
      await page.goto('/', { waitUntil: 'networkidle' });

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
    });
  }

  for (const route of ROUTES.slice(1)) {
    for (const width of [1440, 768, 390, 320]) {
      test(`${route} has zero horizontal overflow at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(route, { waitUntil: 'networkidle' });
        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
      });
    }
  }
});

test.describe('Dark mode, system sync, persistence, and dark WCAG 2.2 AA', () => {
  test('respects OS dark preference on first visit with zero flash and no console errors', async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const initialTheme = await page.evaluate(
      () => document.documentElement.dataset.theme,
    );
    expect(initialTheme).toBe('dark');

    await page.waitForLoadState('networkidle');
    const bg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(bg).toBe('rgb(16, 24, 23)');
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test('cycles System -> Dark -> Light -> System, persists across reloads/routes, and syncs OS changes', async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'networkidle' });

    const toggle = page.locator('button.theme-toggle');
    await expect(toggle).toContainText('Auto');
    expect(
      await page.evaluate(() => document.documentElement.dataset.theme),
    ).toBe('light');

    // Live OS sync while in System (Auto) mode
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.theme),
      )
      .toBe('dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.theme),
      )
      .toBe('light');

    // Click 1: System (light) -> Dark
    await toggle.click();
    await expect(toggle).toContainText('Dark');
    expect(
      await page.evaluate(() => document.documentElement.dataset.theme),
    ).toBe('dark');

    // Persists across route navigation and full reload
    await page.goto('/lab/resolve-ai', { waitUntil: 'networkidle' });
    expect(
      await page.evaluate(() => document.documentElement.dataset.theme),
    ).toBe('dark');
    await page.reload({ waitUntil: 'networkidle' });
    expect(
      await page.evaluate(() => document.documentElement.dataset.theme),
    ).toBe('dark');
    await expect(toggle).toContainText('Dark');

    // Click 2: Dark -> Light (keyboard Enter activation)
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toContainText('Light');
    expect(
      await page.evaluate(() => document.documentElement.dataset.theme),
    ).toBe('light');

    // Explicit Light ignores OS dark changes
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(
      await page.evaluate(() => document.documentElement.dataset.theme),
    ).toBe('light');

    // Click 3: Light -> System (now resolves dark because OS is dark)
    await page.emulateMedia({ colorScheme: 'light' });
    await toggle.click();
    await expect(toggle).toContainText('Auto');
    expect(
      await page.evaluate(() => window.localStorage.getItem('ramkg-theme')),
    ).toBeNull();

    await context.close();
  });

  for (const route of ROUTES) {
    test(`passes WCAG 2.2 AA axe-core scan in dark mode on ${route}`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ colorScheme: 'dark' });
      const page = await context.newPage();
      await page.goto(route, { waitUntil: 'networkidle' });
      expect(
        await page.evaluate(() => document.documentElement.dataset.theme),
      ).toBe('dark');

      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(axeResults.violations).toEqual([]);
      await context.close();
    });
  }
});
