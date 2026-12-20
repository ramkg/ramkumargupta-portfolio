import React from 'react';
import Link from 'next/link';
import type { ArticleRecord } from '@/content/portfolio';
import { buildArticleJsonLd, serializeJsonLd } from '@/lib/seo';

interface ArticleViewProps {
  article: ArticleRecord;
  leadVisual?: React.ReactNode;
  closingVisual?: React.ReactNode;
}

export function ArticleView({
  article,
  leadVisual,
  closingVisual,
}: ArticleViewProps) {
  const jsonLd = buildArticleJsonLd(article);

  return (
    <div className="wrap">
      <main id="start" className="article" tabIndex={-1}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
        <article className="essay">
          <div>
            <Link className="back" href={article.backHref}>
              {article.backLabel}
            </Link>
            <div className="small">
              {article.contextLabel} &nbsp; / &nbsp; {article.organization}
            </div>
            <h1>{article.title}</h1>
            <div className="byline">
              <span>{article.byline}</span>
              {article.revisionLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{article.revisionLabel}</span>
                </>
              )}
            </div>
            <p className="lede">{article.summary}</p>

            {leadVisual}

            <div className="prose">
              {article.sections.map((section) => (
                <section key={section.heading}>
                  <h2>{section.heading}</h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </section>
              ))}
            </div>

            {closingVisual}

            {article.evidenceLinks && article.evidenceLinks.length > 0 && (
              <div className="storylinks" aria-label="Pinned source evidence">
                <span className="storylinks-label">Verified repository evidence</span>
                {article.evidenceLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}

            <nav className="storylinks" aria-label="Continue reading">
              <Link href="/#experience">Career history</Link>
              <Link href="/#contact">Contact</Link>
              <a href="#top">Back to top ↑</a>
            </nav>
          </div>
        </article>
      </main>
    </div>
  );
}
