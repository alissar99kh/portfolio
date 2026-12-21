// Everything on the site comes from Alissar's CV (12/2026). Edit here, not in the components.

export const profile = {
  name: 'Alissar Alkhous',
  title: 'Software Engineer & Web Developer',
  email: 'alissaralkhous@gmail.com',
  linkedin: 'https://www.linkedin.com/in/alissar-alkhous-176236267',
  linkedinHandle: 'alissar-alkhous-176236267',
  location: 'Damascus, Syria',
  intro: 'Full stack developer in Damascus, open to remote. I build secure .NET and React platforms and production AI systems.',
  education: 'B.A. Software Engineering, Damascus University',
  languages: 'Arabic (native), English (full professional)',
  experienced: ['.NET', 'C#', 'React', 'TypeScript', 'LangGraph', 'SQL Server'],
};

export const stats = [
  { value: 4, suffix: '+', label: 'Years of experience' },
  { value: 13, suffix: '', label: 'Client companies' },
  { value: 310, suffix: '', label: 'AI test cases' },
];

export type Hub = {
  id: string;
  title: string;
  example: string;
  color: string;
  leaves: string[];
  uses: string[];
};

export const hubs: Hub[] = [
  {
    id: 'be', title: 'Backend', example: '.NET 10 Minimal API, Clean Architecture', color: 'var(--rose)',
    leaves: ['C#', '.NET 8 / 10', 'ASP.NET Core', 'CQRS · MediatR', 'Laravel · PHP'],
    uses: [
      'Built a production document platform on .NET 10 Minimal API with Clean Architecture and CQRS through MediatR.',
      'Built two public portals on .NET 8 and an integration service that connects them to Compass HR.',
      'Designed RESTful APIs in Laravel for web and mobile apps, with documentation for third-party developers.',
    ],
  },
  {
    id: 'fe', title: 'Frontend', example: 'Review queues with live validation', color: '#d98a2b',
    leaves: ['React', 'TypeScript', 'AngularJS', 'TanStack Query', 'Tailwind'],
    uses: [
      'Shipped a review-queue UI in TypeScript with approve and reject flows, ingredient management and real-time validation.',
      'Built recruitment and internship portals in React.',
      'Built new Compass HR features on AngularJS.',
    ],
  },
  {
    id: 'ai', title: 'AI systems', example: 'Bilingual HR assistant, 31 intents', color: 'var(--teal)',
    leaves: ['LangGraph', 'FastAPI', 'RAG', 'Claude', 'ChromaDB'],
    uses: [
      'Built a bilingual Arabic and English AI middleware over the enterprise HR API with Python, FastAPI and LangGraph, with conversation state in Redis.',
      'Moved intent routing to a 31-intent taxonomy and measured every change against a 310-case evaluation set.',
      'Used Claude for structured data extraction from safety data sheets.',
    ],
  },
  {
    id: 'sec', title: 'Security', example: 'Rotating tokens, constant-time logins', color: '#8a4fd1',
    leaves: ['JWT', 'OAuth 2.0', 'BCrypt', 'Rate limiting', 'Secure uploads'],
    uses: [
      'Designed JWT auth revalidated against password changes and account status, with rotating refresh tokens.',
      'Secured service calls with per-module OAuth 2.0 client credentials, an IP allow-list and least-privilege database accounts.',
      'Led the fix for a high-severity audit finding by migrating legacy passwords to BCrypt.',
    ],
  },
  {
    id: 'data', title: 'Data & infra', example: 'Temporal workflows over Azure Blob', color: '#2f7fd1',
    leaves: ['SQL Server', 'Redis', 'Temporal', 'Azure', 'Docker'],
    uses: [
      'Orchestrated document processing with Temporal workflows over Azure Blob Storage and Azure Document Intelligence.',
      'Tuned slow SQL Server queries and application paths in production.',
      'Built a file-intake pipeline with quarantine, SHA-256 checks and magic-byte type verification.',
    ],
  },
  {
    id: 'node', title: 'Node.js', example: 'Event-driven JavaScript on the server', color: '#3f9b4b',
    leaves: ['JavaScript', 'TypeScript', 'npm', 'Event loop', 'Async I/O'],
    uses: [
      'Writes server-side JavaScript and TypeScript in the event-driven style this whole page is built around.',
      'Uses Node tooling and npm packages across the React and TypeScript front ends, including this site.',
    ],
  },
];

export const hubLinks: [string, string][] = [['be', 'sec'], ['be', 'fe'], ['ai', 'data'], ['node', 'fe'], ['be', 'data'], ['ai', 'be']];

export type Step = { tag: string; when: string; title: string; where: string; points: string[]; tags: string[]; now?: boolean };

// newest first: the top of the tree is today
export const career: Step[] = [
  { tag: 'Now', when: 'Today', title: 'Full Stack Developer', where: 'NTG · Damascus', now: true,
    points: ['Still growing Compass HR, its public portals and its AI assistant.'], tags: [] },
  { tag: '2026', when: '03/2026 – 09/2026', title: 'Full Stack Developer, Curator Platform', where: 'Dmaze Solutions AS · remote contract',
    points: ['Production safety-data-sheet platform on .NET 10 Minimal API and React/TypeScript.', 'Temporal workflows over Azure Blob Storage.', 'PDF extraction with Azure Document Intelligence and Claude.', 'Compliance features: flag tracking, H-phrase taxonomy, locale-aware payloads.'],
    tags: ['.NET 10', 'CQRS', 'Temporal', 'Azure', 'Claude'] },
  { tag: '2025', when: '2025', title: 'Graduated in Software Engineering', where: 'Damascus University',
    points: ['Finished the B.A. while working full time as a developer.'], tags: [] },
  { tag: 'NTG', when: 'At NTG', title: 'Compass AI HR Assistant', where: 'Notable project',
    points: ['Bilingual Arabic/English AI middleware over the HR API.', '31-intent routing, checked against a 310-case evaluation set.', 'Faster replies through templating.'],
    tags: ['Python', 'FastAPI', 'LangGraph', 'Redis'] },
  { tag: 'NTG', when: 'At NTG', title: 'Recruitment & Internship Portals', where: 'Notable project',
    points: ['Two public portals in .NET 8 and React plus an integration service.', 'Rotating refresh tokens, BCrypt, OAuth 2.0 between services.', 'Secure file intake: quarantine, SHA-256, magic-byte checks.', 'Led the fix for a high-severity audit finding.'],
    tags: ['.NET 8', 'React', 'JWT', 'OAuth 2.0'] },
  { tag: '2022', when: '06/2022', title: 'Full Stack Developer', where: 'NTG · Damascus · full time',
    points: ['Compass HR features with ASP.NET MVC, SQL Server and AngularJS.', 'Customised and deployed for about 13 client companies.', 'Code reviews, production fixes and query tuning in an Agile team.'],
    tags: ['ASP.NET MVC', 'SQL Server', 'AngularJS'] },
  { tag: '2021', when: '06/2021', title: 'Backend Developer', where: 'Freelance · remote',
    points: ['RESTful APIs in Laravel for web and mobile apps.', 'MySQL models built for integrity and speed.', 'API docs and support for third-party developers.'],
    tags: ['Laravel', 'PHP', 'MySQL'] },
  { tag: '2018', when: '2018', title: 'Started Software Engineering', where: 'Damascus University',
    points: ['Where the roots were planted.'], tags: [] },
];

// The program shown in the code section. It runs on Node 18+ exactly as written.
export const program = `import { EventEmitter, once } from 'node:events';
import { setTimeout as think } from 'node:timers/promises';

const alissar = new EventEmitter();
const steps = ['trace it', 'test it', 'fix it', 'ship it'];

alissar.on('problem', async (issue) => {
  console.log(\`▸ \${issue}\`);
  for (const step of steps) {
    await think(250);
    console.log(\`  ✓ \${step}\`);
  }
  alissar.emit('solved', issue);
});

const issues = [
  'slow SQL queries',
  '13 clients, one HR system',
  'manual PDF data entry',
  'AI misreading intents',
];
for (const issue of issues) {
  alissar.emit('problem', issue);
  await once(alissar, 'solved');
  console.log('  boom. fixed.\\n');
}
console.log('Next problem? → alissaralkhous@gmail.com');`;

export const programIssues = ['slow SQL queries', '13 clients, one HR system', 'manual PDF data entry', 'AI misreading intents'];
export const programSteps = ['trace it', 'test it', 'fix it', 'ship it'];
