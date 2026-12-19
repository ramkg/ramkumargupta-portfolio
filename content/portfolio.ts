export interface EvidenceLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface ArticleSeo {
  path: string;
  title: string;
  description: string;
  socialImage: string;
  socialAlt: string;
  headline: string;
}

export interface ArticleRecord {
  slug: string;
  category: 'work' | 'lab';
  indexNumber: string;
  contextLabel: string;
  organization: string;
  title: string;
  summary: string;
  backHref: string;
  backLabel: string;
  byline: string;
  revisionLabel?: string;
  sections: ArticleSection[];
  evidenceLinks?: EvidenceLink[];
  seo: ArticleSeo;
}

export interface CareerEntry {
  period: string;
  company: string;
  role: string;
  summary: string;
}

export interface FieldNote {
  topic: string;
  title: string;
  summary: string;
  href: string;
}

export interface EventStep {
  stepIndex: number;
  shortLabel: string;
  eventTitle: string;
  meta: string;
  deltaLabel: string;
  totalPicked: number;
  latestTemp: string;
  lastSeq: string;
  statusNote: string;
  kind: 'initial' | 'accepted' | 'duplicate' | 'late';
}

export interface ResolveAiAblationRow {
  setup: string;
  recallAt5: string;
  ndcgAt5: string;
  meanTime: string;
}

export const SITE = {
  name: 'Ramkumar Gupta',
  origin: 'https://www.ramkg.dev',
  location: 'India',
  email: 'ramgosaipur@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/ramkumar-gupta/',
  githubUrl: 'https://github.com/ramkg',
  // Keep null until a redacted, publication-safe public PDF is explicitly approved.
  approvedResumeUrl: null as string | null,
  seo: {
    title: 'Ramkumar Gupta — Full-Stack & Distributed Systems Engineer',
    description:
      'Engineering leadership, distributed systems, cloud architecture and applied AI. Explore selected engineering work, technical decisions and independent experiments.',
    socialImage: '/og-image.png',
    socialAlt:
      'Ramkumar Gupta — Engineering systems that scale. Built to be trusted. Full-Stack, Distributed Systems and Applied AI.',
  },
} as const;

export const NAV_ITEMS = [
  { href: '/#work', label: 'Work' },
  { href: '/#lab', label: 'Experiments' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#contact', label: 'Contact' },
] as const;

export const HERO_COPY = {
  role: 'Lead Engineer',
  discipline: 'Full-stack & distributed systems',
  headlineLine1: 'I build systems',
  headlineLead: 'that ',
  headlineEmphasis: 'keep count.',
  introduction:
    'I’m Ramkumar Gupta, a hands-on engineering leader with a decade in distributed systems and full-stack platforms. I work on financial reporting at Chargebee; at 7-Eleven, I led eight engineers building storefronts and live order tracking.',
  primaryCta: {
    label: 'Explore my work',
    href: '/#work',
  },
  secondaryCta: {
    label: 'Career history',
    href: '/#experience',
  },
} as const;

export const EVENT_SEQUENCE_STEPS: readonly EventStep[] = [
  {
    stepIndex: 0,
    shortLabel: '0',
    eventTitle: 'Initial device state',
    meta: 'No events processed',
    deltaLabel: '0',
    totalPicked: 0,
    latestTemp: '—',
    lastSeq: '—',
    statusNote:
      'Synthetic scanner starts at zero cartons with no persisted reading.',
    kind: 'initial',
  },
  {
    stepIndex: 1,
    shortLabel: 'A (+2)',
    eventTitle: 'A · +2',
    meta: 'Seq 42 · 4 °C',
    deltaLabel: '+2',
    totalPicked: 2,
    latestTemp: '4 °C',
    lastSeq: '42',
    statusNote:
      'Event A arrives (Seq 42): unique ID adds 2 cartons and records 4 °C.',
    kind: 'accepted',
  },
  {
    stepIndex: 2,
    shortLabel: 'Retry',
    eventTitle: 'A retry · +0',
    meta: 'Seq 42 · 4 °C',
    deltaLabel: '+0',
    totalPicked: 2,
    latestTemp: '4 °C',
    lastSeq: '42',
    statusNote:
      'Retry of event A arrives on another worker: already seen in PostgreSQL, adds 0.',
    kind: 'duplicate',
  },
  {
    stepIndex: 3,
    shortLabel: 'B late',
    eventTitle: 'B late · +1',
    meta: 'Seq 41 · 6 °C',
    deltaLabel: '+1',
    totalPicked: 3,
    latestTemp: '4 °C',
    lastSeq: '42',
    statusNote:
      'Count each event once. Keep the temperature from the highest sequence number.',
    kind: 'late',
  },
] as const;

export const RESOLVE_AI_RESULTS: readonly ResolveAiAblationRow[] = [
  {
    setup: 'Vectors',
    recallAt5: '0.9524',
    ndcgAt5: '0.8813',
    meanTime: '173 ms',
  },
  {
    setup: 'Hybrid',
    recallAt5: '1.0000',
    ndcgAt5: '0.9600',
    meanTime: '173 ms',
  },
  {
    setup: 'Full pipeline',
    recallAt5: '1.0000',
    ndcgAt5: '0.9739',
    meanTime: '824 ms',
  },
] as const;

export const PROFESSIONAL_WORK: readonly ArticleRecord[] = [
  {
    slug: 'storefront',
    category: 'work',
    indexNumber: '01',
    contextLabel: 'Professional work',
    organization: '7-Eleven',
    title: 'What needs to load before a shopper can start?',
    summary:
      'We moved rendering work to the server and split JavaScript by route. That changed what the browser needed to do before showing a useful page.',
    backHref: '/#work',
    backLabel: '← Back to work',
    byline: 'Ramkumar Gupta',
    sections: [
      {
        heading: 'The problem',
        paragraphs: [
          'A shopper opening a storefront needs to see what’s available. Making that person wait for code used on other pages puts unrelated features on the critical path.',
        ],
      },
      {
        heading: 'The constraint',
        paragraphs: [
          'The storefront served multiple regions. Some content could be shared, while other content varied by location or language. A fast page showing the wrong information would still fail the shopper.',
        ],
      },
      {
        heading: 'The decision',
        paragraphs: [
          'We used server-side rendering for the initial view, split the application by route and changed how we cached content. The browser could start with the page the shopper had requested.',
        ],
      },
      {
        heading: 'The trade-off',
        paragraphs: [
          'Server rendering moves work onto the request path. Caching can reduce that work, but it adds a question to every review. Which requests are allowed to share this response?',
        ],
      },
      {
        heading: 'How we shipped',
        paragraphs: [
          'I worked across the React storefront and Node.js services. Our release process included canary deployments and rollback procedures so that the team could limit the reach of a change.',
        ],
      },
      {
        heading: 'What changed',
        paragraphs: [
          'The initial view loaded sooner. Code for other routes could wait until the shopper needed it.',
        ],
      },
      {
        heading: 'My contribution',
        paragraphs: [
          'I led the engineering team, worked on the rendering changes and reviewed the service boundaries with product and platform colleagues. The storefront and its rollout were a team effort.',
        ],
      },
    ],
    seo: {
      path: '/work/storefront',
      title: 'Storefront performance at 7-Eleven | Ramkumar Gupta',
      description:
        'How a multi-region storefront balanced server rendering, JavaScript delivery and cache freshness, and how I approached the rollout with my team.',
      socialImage: '/social/storefront.png',
      socialAlt:
        'What needs to load before a shopper can start? · Professional work · Ramkumar Gupta',
      headline: 'What needs to load before a shopper can start?',
    },
  },
  {
    slug: 'historical-data',
    category: 'work',
    indexNumber: '02',
    contextLabel: 'Professional work',
    organization: 'Quantiphi',
    title: 'When is a data migration actually finished?',
    summary:
      'Moving historical records into Aurora Serverless was only part of the work. The other part was establishing whether applications could trust the migrated data.',
    backHref: '/#work',
    backLabel: '← Back to work',
    byline: 'Ramkumar Gupta',
    sections: [
      {
        heading: 'The problem',
        paragraphs: [
          'The application needed to answer questions about records held in several older databases. Moving the data would be useful only if the application could still answer those questions.',
        ],
      },
      {
        heading: 'The constraint',
        paragraphs: [
          'Historical data carries years of differences in how records were written. A successful transfer alone tells you very little about the answers a user will get.',
        ],
      },
      {
        heading: 'The decision',
        paragraphs: [
          'We used AWS Database Migration Service to move historical records into Amazon Aurora Serverless. We treated data validation as a separate part of the work.',
        ],
      },
      {
        heading: 'The trade-off',
        paragraphs: [
          'A managed service reduces the amount of transfer code a team has to own. The team still owns the meaning of the records, including which differences matter to the application.',
        ],
      },
      {
        heading: 'How we worked',
        paragraphs: [
          'I helped evaluate cloud services, worked on the migration and contributed to the serverless application that queried the data. I worked with teammates on backend and frontend conventions.',
        ],
      },
      {
        heading: 'What changed',
        paragraphs: [
          'The application could query migrated history in Aurora. The distinction I carry into later projects is between the completion of a transfer and evidence that the result is usable.',
        ],
      },
      {
        heading: 'My contribution',
        paragraphs: [
          'My work covered the proof of concept, migration and validation alongside other engineers. For a similar project today, I would agree on a small set of business questions and compare their answers on both sides before switching readers.',
        ],
      },
    ],
    seo: {
      path: '/work/historical-data',
      title: 'Validating a historical data migration | Ramkumar Gupta',
      description:
        'A personal account of moving historical records with AWS DMS, validating the result and separating transfer completion from application readiness.',
      socialImage: '/social/historical-data.png',
      socialAlt:
        'When is a data migration actually finished? · Professional work · Ramkumar Gupta',
      headline: 'When is a data migration actually finished?',
    },
  },
] as const;

export const INDEPENDENT_EXPERIMENTS: readonly ArticleRecord[] = [
  {
    slug: 'event-order',
    category: 'lab',
    indexNumber: '03',
    contextLabel: 'Independent experiment',
    organization: 'TypeScript + PostgreSQL',
    title: 'The late event still counts.',
    summary:
      'A coding-agent benchmark asks whether a fix survives retries and out-of-order messages across four workers. The total and the latest reading follow different rules.',
    backHref: '/#lab',
    backLabel: '← Back to experiments',
    byline: 'Ramkumar Gupta',
    revisionLabel: 'Rev. da3fe2a',
    sections: [
      {
        heading: 'The problem',
        paragraphs: [
          'A scanner reports a pick and the temperature at the time. A retry can count the same cartons twice. A late message can replace a newer reading with an older one.',
        ],
      },
      {
        heading: 'The constraint',
        paragraphs: [
          'Four independent OS worker processes share PostgreSQL 16 inside a locked-down container with no network access. A list of seen IDs held in one worker cannot tell another worker what it has already counted, and non-superuser database roles prevent altering the schema.',
        ],
      },
      {
        heading: 'The decision',
        paragraphs: [
          'I put two rules in the benchmark. Each new event ID is recorded in pick_audit_log and contributes its quantity once. Only a strictly higher device sequence number can replace the latest temperature and sequence pointer.',
          'The grader runs out of band: the workspace is frozen read-only, protected files are verified by SHA-256, and the four workers execute as an unprivileged user (UID 1001) while PostgreSQL state is verified externally.',
        ],
      },
      {
        heading: 'The trade-off',
        paragraphs: [
          'A database-backed, multi-process test takes more setup than a single-process unit test. In exchange it exposes race conditions and process-local shortcuts that disappear when all messages go to the same worker.',
        ],
      },
      {
        heading: 'A worked example',
        paragraphs: [
          'Start at zero. A arrives at sequence 42 with two cartons and a reading of 4 °C. A arrives again. B then arrives at sequence 41 with one carton and a reading of 6 °C. B is older, but it is a new event. The correct final state is three cartons at 4 °C. These are illustrative synthetic inputs grounded in the benchmark rules, not store telemetry.',
        ],
      },
      {
        heading: 'What the check establishes',
        paragraphs: [
          'The first task checks the stored total, latest reading and 2,500 ms burst latency across 150 unique events and overlapping redeliveries over four workers. It is one of three tasks in the suite alongside IAM tenant cache isolation and PostgreSQL cursor backpressure.',
          'The linked CI run verifies the benchmark itself—confirming that the broken baseline and a process-local shortcut score 0.0 while the reference oracle scores 1.0, plus hijack and mutation checks. It does not establish how often any particular coding agent solves the task.',
        ],
      },
      {
        heading: 'My contribution',
        paragraphs: [
          'I built the benchmark around real backend failure cases, privilege-isolated grading checks and explicit shortcut exploits. I want a solution that looks right in a small example to face the conditions that make it fail.',
        ],
      },
    ],
    evidenceLinks: [
      {
        label: 'Read the task',
        href: 'https://github.com/ramkg/ts-agent-eval-bench/blob/da3fe2a0b56d64a9380d5d951c1d5d286283b9c7/tasks/01-iot-mqtt-idempotency-storm/instruction.md',
        external: true,
      },
      {
        label: 'Inspect the four-worker test',
        href: 'https://github.com/ramkg/ts-agent-eval-bench/blob/da3fe2a0b56d64a9380d5d951c1d5d286283b9c7/tasks/01-iot-mqtt-idempotency-storm/tests/adversarial.spec.ts',
        external: true,
      },
      {
        label: 'View the CI run',
        href: 'https://github.com/ramkg/ts-agent-eval-bench/actions/runs/48942275285',
        external: true,
      },
      {
        label: 'Benchmark repository',
        href: 'https://github.com/ramkg/ts-agent-eval-bench',
        external: true,
      },
    ],
    seo: {
      path: '/lab/event-order',
      title: 'Testing retries across four workers | Ramkumar Gupta',
      description:
        'A TypeScript and PostgreSQL exercise in evaluating coding agents. A repeated event, a late arrival and two different rules for updating state.',
      socialImage: '/social/event-order.png',
      socialAlt: 'The late event still counts. · Independent experiment · Ramkumar Gupta',
      headline: 'The late event still counts.',
    },
  },
  {
    slug: 'resolve-ai',
    category: 'lab',
    indexNumber: '04',
    contextLabel: 'Independent experiment',
    organization: 'ResolveAI',
    title: 'When should an incident assistant stay silent?',
    summary:
      'I compared three retrieval setups on a small incident dataset. Two reached the same recall, but the more complex setup took considerably longer.',
    backHref: '/#lab',
    backLabel: '← Back to experiments',
    byline: 'Ramkumar Gupta',
    revisionLabel: 'Rev. 4d7bfb7',
    sections: [
      {
        heading: 'The problem',
        paragraphs: [
          'An incident assistant can quote a real document and still reach the wrong conclusion. I wanted to see what evidence it retrieved, how tenant isolation held at the database layer, and how it behaved when the evidence ran out.',
        ],
      },
      {
        heading: 'The constraint',
        paragraphs: [
          'An error code or commit SHA often needs an exact lexical match. A symptom described in different words can require a semantic match. Four of the 25 examples in the dataset deliberately lack enough evidence to answer, and five include indirect prompt-injection text.',
        ],
      },
      {
        heading: 'The decision',
        paragraphs: [
          'I compared dense vector search with a hybrid search that combines semantic embeddings, PostgreSQL tsvector and BM25 through Reciprocal Rank Fusion under forced PostgreSQL Row-Level Security. A third configuration added cross-encoder reranking, a corrective retrieval loop and tiered model routing. Read-only diagnostics run through MCP, and a deterministic verifier checks every cited quote against retrieved spans before allowing an answer.',
        ],
      },
      {
        heading: 'The trade-off',
        paragraphs: [
          'Adding stages can improve the ranking order of retrieved evidence (NDCG@5 rose from 0.9600 to 0.9739 in the saved report). It also slows the investigation by roughly 4.8× on CPU. Changing reranking, corrective retrieval and model routing together makes the cause of any difference harder to isolate.',
        ],
      },
      {
        heading: 'How I evaluated it',
        paragraphs: [
          'The runner scores retrieval on 21 answerable cases. If none of the expected chunks appear in the top five, the runner falls back to giving credit for finding the parent document—so Recall@5 is not strict passage-level recall. Mean time covers all 25 cases; the four abstention cases have no retrieval score.',
          'Separately, the verifier checks quotation existence rather than logical entailment, and the metric helper awards full citation precision when zero citations are attempted. Because the model adapter also supports an offline mode and cost fields are estimated, I treat the saved report as a local ablation record rather than a production benchmark.',
        ],
      },
      {
        heading: 'What the saved run shows',
        paragraphs: [
          'In the saved repository report from 13 December 2026, hybrid search and the full pipeline both scored 1.0000 on the runner’s Recall@5 measure, while mean investigation time rose from 173 ms to 824 ms. For a small corpus like this I’d start with hybrid search and test each extra stage one factor at a time.',
          'The 25-case dataset and five adversarial examples are useful for regression checks during development, but far too small to prove general answer correctness, cost savings or production safety.',
        ],
      },
      {
        heading: 'My contribution',
        paragraphs: [
          'I built the retrieval comparison, forced RLS schema, MCP diagnostics boundary and deterministic citation verifier as an independent project. My next test would score exact passages and parent documents separately, record the exact model and execution mode in the report, and review whether each real quotation actually supports the conclusion.',
        ],
      },
    ],
    evidenceLinks: [
      {
        label: 'Inspect the evaluation runner',
        href: 'https://github.com/ramkg/resolve-ai/blob/4d7bfb70bcdea83bf388a3fbdd8b714ebfad2812/evals/run_ablation.py',
        external: true,
      },
      {
        label: 'Read the saved results',
        href: 'https://github.com/ramkg/resolve-ai/blob/4d7bfb70bcdea83bf388a3fbdd8b714ebfad2812/evals/results/ablation_report.json',
        external: true,
      },
      {
        label: 'View the 25 cases',
        href: 'https://github.com/ramkg/resolve-ai/blob/4d7bfb70bcdea83bf388a3fbdd8b714ebfad2812/evals/golden_dataset.json',
        external: true,
      },
      {
        label: 'Inspect the verifier',
        href: 'https://github.com/ramkg/resolve-ai/blob/4d7bfb70bcdea83bf388a3fbdd8b714ebfad2812/backend/resolveai/agent/verifier.py',
        external: true,
      },
      {
        label: 'View the CI run',
        href: 'https://github.com/ramkg/resolve-ai/actions/runs/49139263667',
        external: true,
      },
      {
        label: 'ResolveAI repository',
        href: 'https://github.com/ramkg/resolve-ai',
        external: true,
      },
    ],
    seo: {
      path: '/lab/resolve-ai',
      title: 'ResolveAI and the limits of retrieval | Ramkumar Gupta',
      description:
        'An independent RAG experiment on 25 incident examples. Compare retrieval, latency and abstention, including the limits of the scoring method.',
      socialImage: '/social/resolve-ai.png',
      socialAlt:
        'When should an incident assistant stay silent? · Independent experiment · Ramkumar Gupta',
      headline: 'When should an incident assistant stay silent?',
    },
  },
] as const;

export const ENGINEERING_PRACTICE = {
  label: 'Engineering practice',
  paragraphs: [
    'I’ve worked across the stack since 2016, from React interfaces to Node.js services, PostgreSQL and AWS. The question I keep coming back to is simple. When two parts of a system disagree, which answer should the person using it trust?',
    'In design reviews I ask the team to walk through a failure before choosing a solution. What will the customer see? Who can tell whether the data is correct? How do we undo a bad release? At 7-Eleven, that work included defining service boundaries with product and platform teams, reviewing API contracts and mentoring engineers.',
  ],
  notesLinkLabel: 'Read my field notes ↓',
  notesHref: '/#notes',
} as const;

export const CAREER_HISTORY: readonly CareerEntry[] = [
  {
    period: '2026–present',
    company: 'Chargebee',
    role: 'Lead Engineer',
    summary: 'I work on query performance and the reliability of financial reports.',
  },
  {
    period: '2022–2026',
    company: '7-Eleven',
    role: 'Lead Engineer',
    summary:
      'I led a commerce engineering team across storefront performance, localization and order tracking.',
  },
  {
    period: '2018–2022',
    company: 'Quantiphi',
    role: 'Full Stack Developer to Associate Technical Architect',
    summary:
      'I worked on cloud migrations, analytics and access controls, progressing through a senior developer role into architecture.',
  },
  {
    period: '2017–2018',
    company: 'Servify',
    role: 'Product Engineer',
    summary: 'I built CRM APIs and integrations for device service and parts management.',
  },
  {
    period: '2016–2017',
    company: 'Accion Labs',
    role: 'Software Developer',
    summary:
      'I developed administrative interfaces and helped take a recruitment application from wireframes to production.',
  },
] as const;

export const FIELD_NOTES: readonly FieldNote[] = [
  {
    topic: 'Event ordering',
    title: 'The two meanings of “latest”',
    summary:
      'A counter asks whether an event has been seen before. A sensor display asks whether it is newer than the last reading. Dropping every late event fixes the display and quietly breaks the total. I test those two rules separately.',
    href: '/lab/event-order',
  },
  {
    topic: 'AI evaluation',
    title: 'A citation can be real and still be wrong',
    summary:
      'Finding a sentence in a runbook proves the sentence exists. It says little about whether the sentence explains this incident. I want one check for the quotation and another for the conclusion.',
    href: '/lab/resolve-ai',
  },
  {
    topic: 'Data migrations',
    title: 'A completed transfer is not proof of trust',
    summary:
      'Replication tools report row movement, not application meaning. Before switching readers onto a migrated store, agree on a small set of real business questions and compare their answers on both sides.',
    href: '/work/historical-data',
  },
] as const;

export const CONTACT_COPY = {
  label: 'Contact',
  heading: 'Correspondence',
  body: 'For professional correspondence or discussions about engineering, architecture and the work documented here, you can reach me by email or on LinkedIn.',
} as const;

export const ALL_ARTICLES: readonly ArticleRecord[] = [
  ...PROFESSIONAL_WORK,
  ...INDEPENDENT_EXPERIMENTS,
];

export const PUBLISHED_PATHS: readonly string[] = [
  '/',
  ...ALL_ARTICLES.map((article) => article.seo.path),
];

export function getArticleBySlug(
  category: 'work' | 'lab',
  slug: string,
): ArticleRecord | undefined {
  return ALL_ARTICLES.find((a) => a.category === category && a.slug === slug);
}
