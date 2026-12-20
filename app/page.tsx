import Link from 'next/link';
import { ArrowIcon } from '@/components/ArrowIcon';
import { EventOrderFigure } from '@/components/EventOrderFigure';
import {
  CAREER_HISTORY,
  CONTACT_COPY,
  ENGINEERING_PRACTICE,
  FIELD_NOTES,
  HERO_COPY,
  INDEPENDENT_EXPERIMENTS,
  PROFESSIONAL_WORK,
  SITE,
} from '@/content/portfolio';
import {
  buildHomeJsonLd,
  buildHomeMetadata,
  serializeJsonLd,
} from '@/lib/seo';

export const metadata = buildHomeMetadata();

export default function HomePage() {
  const jsonLd = buildHomeJsonLd();

  return (
    <div className="wrap">
      <main id="start" tabIndex={-1}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />

        <div className="hero">
          <div className="intro">
            <div className="kicker">
              <b>{HERO_COPY.role}</b>
              <span>{HERO_COPY.discipline}</span>
            </div>
            <h1>
              {HERO_COPY.headlineLine1}
              <br />
              {HERO_COPY.headlineLead}
              <em>{HERO_COPY.headlineEmphasis}</em>
            </h1>
            <p>{HERO_COPY.introduction}</p>
            <div className="actions">
              <a className="primary" href={HERO_COPY.primaryCta.href}>
                {HERO_COPY.primaryCta.label}{' '}
                <span className="arr" aria-hidden="true">
                  ↓
                </span>
              </a>
              {SITE.approvedResumeUrl ? (
                <a href={SITE.approvedResumeUrl}>Résumé (PDF)</a>
              ) : (
                <a href={HERO_COPY.secondaryCta.href}>
                  {HERO_COPY.secondaryCta.label}
                </a>
              )}
            </div>
          </div>

          <EventOrderFigure showBenchmarkLink />
        </div>

        <section id="work" className="section" aria-labelledby="work-heading">
          <div className="block">
            <div className="small head">Professional work</div>
            <h2 id="work-heading">Selected decisions</h2>
          </div>

          {PROFESSIONAL_WORK.map((item) => (
            <div className="entry" key={item.slug}>
              <div className="tag">
                {item.indexNumber} &nbsp; / &nbsp; {item.organization}
              </div>
              <div className="body">
                <h3>
                  <Link href={item.seo.path}>{item.title}</Link>
                </h3>
                <p>{item.summary}</p>
              </div>
              <span className="jump" aria-hidden="true">
                <ArrowIcon />
              </span>
            </div>
          ))}
        </section>

        <section id="lab" className="section" aria-labelledby="lab-heading">
          <div className="block">
            <div className="small head">Independent work</div>
            <h2 id="lab-heading">AI experiments</h2>
          </div>

          {INDEPENDENT_EXPERIMENTS.map((item) => (
            <div className="entry" key={item.slug}>
              <div className="tag">
                {item.indexNumber} &nbsp; / &nbsp; {item.organization}
              </div>
              <div className="body">
                <h3>
                  <Link href={item.seo.path}>{item.title}</Link>
                </h3>
                <p>{item.summary}</p>
              </div>
              <span className="jump" aria-hidden="true">
                <ArrowIcon />
              </span>
            </div>
          ))}
        </section>

        <section
          id="experience"
          className="section"
          aria-labelledby="experience-heading"
        >
          <div className="block">
            <div className="small head">Experience</div>
            <h2 id="experience-heading">How I work</h2>
          </div>

          <div className="aside">
            <span className="tag">{ENGINEERING_PRACTICE.label}</span>
            <div>
              {ENGINEERING_PRACTICE.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
              <a className="read" href={ENGINEERING_PRACTICE.notesHref}>
                <span className="read-label">Read my field notes</span>
                <span className="arr" aria-hidden="true">
                  ↓
                </span>
              </a>
              {SITE.approvedResumeUrl && (
                <a
                  className="read"
                  href={SITE.approvedResumeUrl}
                  download
                  style={{ marginLeft: '24px' }}
                >
                  Download résumé (PDF)
                </a>
              )}
            </div>
          </div>

          {CAREER_HISTORY.map((entry) => (
            <div className="cv" key={`${entry.period}-${entry.company}`}>
              <span className="time">{entry.period}</span>
              <div>
                <h3>{entry.company}</h3>
                <strong>{entry.role}</strong>
                <p>{entry.summary}</p>
              </div>
            </div>
          ))}
        </section>

        <section id="notes" className="section" aria-labelledby="notes-heading">
          <div className="block">
            <div className="small head">Field notes</div>
            <h2 id="notes-heading">Three rules I use</h2>
          </div>

          {FIELD_NOTES.map((note) => (
            <div className="entry" key={note.title}>
              <div className="tag">{note.topic}</div>
              <div className="body">
                <h3>
                  <Link href={note.href}>{note.title}</Link>
                </h3>
                <p>{note.summary}</p>
              </div>
              <span className="jump" aria-hidden="true">
                <ArrowIcon />
              </span>
            </div>
          ))}
        </section>

        <section
          id="contact"
          className="contact"
          aria-labelledby="contact-heading"
        >
          <span className="small">{CONTACT_COPY.label}</span>
          <div>
            <h2 id="contact-heading">{CONTACT_COPY.heading}</h2>
            <p>{CONTACT_COPY.body}</p>
            <div className="contactlinks">
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              <a
                href={SITE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              <a
                href={SITE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
