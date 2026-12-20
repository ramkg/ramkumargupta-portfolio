import type { Metadata } from 'next';
import {
  CAREER_HISTORY,
  SITE,
  type ArticleRecord,
} from '@/content/portfolio';

export const PERSON_ID = `${SITE.origin}/#person`;
export const WEBSITE_ID = `${SITE.origin}/#website`;
export const PROFILE_PAGE_ID = `${SITE.origin}/#profilepage`;
export const SITE_NAME = 'ramkg.dev';

const PERSON_ALTERNATE_NAMES = [
  'Ram Kumar Gupta',
  'ramkg',
  'RamKG',
  'Ram Gupta',
] as const;

const PERSON_KNOWS_ABOUT = [
  'TypeScript',
  'JavaScript',
  'Node.js',
  'React',
  'Next.js',
  'PostgreSQL',
  'Redis',
  'AWS',
  'Distributed Systems',
  'Applied AI',
  'Retrieval-Augmented Generation',
  'Model Context Protocol',
] as const;

const PERSON_DESCRIPTION =
  'Ramkumar Gupta (ramkg) is a Lead Software Engineer at Chargebee and former engineer at 7-Eleven Global Solution Centre specializing in full-stack TypeScript, Node.js, React, PostgreSQL, distributed systems, and applied AI.';

const PERSON_DISAMBIGUATING_DESCRIPTION =
  'Lead Software Engineer at Chargebee and former Lead Engineer at 7-Eleven Global Solution Centre, specializing in full-stack TypeScript, distributed systems, and applied AI.';

export interface IdReference {
  '@id': string;
}

export interface OrganizationNode {
  '@type': 'Organization';
  name: string;
}

export interface CountryNode {
  '@type': 'Country';
  name: string;
}

export interface PersonNode {
  '@type': 'Person';
  '@id': string;
  name: string;
  alternateName: readonly string[];
  url: string;
  jobTitle: string;
  description: string;
  disambiguatingDescription: string;
  worksFor: OrganizationNode;
  alumniOf: OrganizationNode[];
  homeLocation: CountryNode;
  sameAs: string[];
  knowsAbout: readonly string[];
  image: string;
}

export interface WebSiteNode {
  '@type': 'WebSite';
  '@id': string;
  url: string;
  name: string;
  alternateName: readonly string[];
  description: string;
  inLanguage: string;
  publisher: IdReference;
}

export interface SiteJsonLd {
  '@context': 'https://schema.org';
  '@graph': [WebSiteNode, PersonNode];
}

export interface ProfilePageJsonLd {
  '@context': 'https://schema.org';
  '@type': 'ProfilePage';
  '@id': string;
  url: string;
  name: string;
  isPartOf: IdReference;
  mainEntity: IdReference;
}

export interface ArticleJsonLd {
  '@context': 'https://schema.org';
  '@type': 'Article';
  headline: string;
  description: string;
  mainEntityOfPage: string;
  inLanguage: string;
  author: IdReference;
  publisher: IdReference;
  isPartOf: IdReference;
  image: string;
}

export function buildAbsoluteUrl(path: string): string {
  if (path === '/') {
    return `${SITE.origin}/`;
  }
  return `${SITE.origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildHomeMetadata(): Metadata {
  const canonical = buildAbsoluteUrl('/');
  const imageUrl = buildAbsoluteUrl(SITE.seo.socialImage);

  return {
    title: SITE.seo.title,
    description: SITE.seo.description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: SITE.seo.title,
      description: SITE.seo.description,
      url: canonical,
      locale: 'en_US',
      images: [
        {
          url: imageUrl,
          secureUrl: imageUrl,
          width: 1200,
          height: 630,
          type: 'image/png',
          alt: SITE.seo.socialAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE.seo.title,
      description: SITE.seo.description,
      images: [
        {
          url: imageUrl,
          alt: SITE.seo.socialAlt,
        },
      ],
    },
  };
}

export function buildArticleMetadata(article: ArticleRecord): Metadata {
  const canonical = buildAbsoluteUrl(article.seo.path);
  const imageUrl = buildAbsoluteUrl(article.seo.socialImage);

  return {
    title: article.seo.title,
    description: article.seo.description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'article',
      siteName: SITE_NAME,
      title: article.seo.title,
      description: article.seo.description,
      url: canonical,
      locale: 'en_US',
      authors: [SITE.name],
      images: [
        {
          url: imageUrl,
          secureUrl: imageUrl,
          width: 1200,
          height: 630,
          type: 'image/png',
          alt: article.seo.socialAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seo.title,
      description: article.seo.description,
      images: [
        {
          url: imageUrl,
          alt: article.seo.socialAlt,
        },
      ],
    },
  };
}

function buildAlumniOrganizations(): OrganizationNode[] {
  const nameOverrides: Record<string, string> = {
    '7-Eleven': '7-Eleven Global Solution Centre',
  };

  return CAREER_HISTORY.filter((entry) => entry.company !== 'Chargebee').map(
    (entry) => ({
      '@type': 'Organization',
      name: nameOverrides[entry.company] ?? entry.company,
    }),
  );
}

export function buildPersonNode(): PersonNode {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.name,
    alternateName: [...PERSON_ALTERNATE_NAMES],
    url: buildAbsoluteUrl('/'),
    jobTitle: 'Lead Software Engineer',
    description: PERSON_DESCRIPTION,
    disambiguatingDescription: PERSON_DISAMBIGUATING_DESCRIPTION,
    worksFor: {
      '@type': 'Organization',
      name: 'Chargebee',
    },
    alumniOf: buildAlumniOrganizations(),
    homeLocation: {
      '@type': 'Country',
      name: SITE.location,
    },
    sameAs: [SITE.linkedinUrl, SITE.githubUrl],
    knowsAbout: [...PERSON_KNOWS_ABOUT],
    image: buildAbsoluteUrl(SITE.seo.socialImage),
  };
}

export function buildSiteJsonLd(): SiteJsonLd {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: buildAbsoluteUrl('/'),
        name: SITE_NAME,
        alternateName: [SITE.name, 'ramkg'],
        description: SITE.seo.description,
        inLanguage: 'en',
        publisher: {
          '@id': PERSON_ID,
        },
      },
      buildPersonNode(),
    ],
  };
}

export function buildHomeJsonLd(): ProfilePageJsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': PROFILE_PAGE_ID,
    url: buildAbsoluteUrl('/'),
    name: SITE.seo.title,
    isPartOf: {
      '@id': WEBSITE_ID,
    },
    mainEntity: {
      '@id': PERSON_ID,
    },
  };
}

export function buildArticleJsonLd(article: ArticleRecord): ArticleJsonLd {
  const canonical = buildAbsoluteUrl(article.seo.path);
  const imageUrl = buildAbsoluteUrl(article.seo.socialImage);

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.seo.headline,
    description: article.seo.description,
    mainEntityOfPage: canonical,
    inLanguage: 'en',
    author: {
      '@id': PERSON_ID,
    },
    publisher: {
      '@id': PERSON_ID,
    },
    isPartOf: {
      '@id': WEBSITE_ID,
    },
    image: imageUrl,
  };
}
