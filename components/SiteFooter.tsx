import { SITE } from '@/content/portfolio';

export function SiteFooter() {
  return (
    <div className="wrap">
      <footer className="foot">
        <div className="foot-meta">
          <span>
            {SITE.name} · {SITE.location}
          </span>
          <span>
            Personal engineering notes · Independent experiments are my own.
          </span>
        </div>
        <div className="foot-links">
          <a
            href={SITE.githubUrl}
            target="_blank"
            rel="me noopener noreferrer"
          >
            GitHub
          </a>
          <a
            href={SITE.linkedinUrl}
            target="_blank"
            rel="me noopener noreferrer"
          >
            LinkedIn
          </a>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
