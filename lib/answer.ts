import profile from '../data/profile.json';

/** Picks an answer from the résumé data by matching words. No AI and no network. */

const { name, email } = profile;
type Job = (typeof profile.jobs)[number];

const norm = (s: string) => s.toLowerCase().replace(/\.(?=js\b)/g, '').replace(/\s+js\b/g, 'js');
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mentions = (text: string, term: string) => new RegExp(`(^|[^a-z0-9])${escape(term)}($|[^a-z0-9+#])`).test(text);

// every technology named in the skill ratings or in a job
const technologies = new Map<string, string>();
for (const label of [...profile.skills.map((s) => s.name), ...profile.jobs.flatMap((j) => j.skills.split(/[,·]/))]) {
  const clean = label.trim().replace(/\.$/, '');
  if (clean && !technologies.has(norm(clean))) technologies.set(norm(clean), clean);
}
const ALIASES: Record<string, string> = {
  vue: 'vuejs', react: 'reactjs', node: 'nodejs', 'react js': 'reactjs', sass: 'scss', gulp: 'gulpjs',
};

const companies: [string[], string][] = [
  [['c3', 'c3.ai'], 'c3'],
  [['luminii'], 'luminii'],
  [['williams sonoma', 'williams-sonoma', 'williams', 'sonoma'], 'william'],
  [['liveramp', 'live ramp'], 'liveramp'],
  [['visa'], 'visa'],
  [['contractor', 'freelance', 'freelancer', 'self-employed'], 'independent'],
];

const describeJob = (job: Job) =>
  `${job.jobTitle} at ${job.company} (${job.dates}). ${job.role}.\n\n${job.description.slice(0, 3).map((d) => `• ${d}`).join('\n')}`;

function technology(term: string, label: string): string {
  const rating = profile.skills.find((s) => norm(s.name) === term);
  const used = profile.jobs.filter((j) => j.skills.split(/[,·]/).some((s) => norm(s.trim().replace(/\.$/, '')) === term));
  const projects = profile.githubProjects.filter((p) => norm(p.tech) === term);
  const lines = [`Yes, ${name} lists ${label}.`];
  if (rating) lines.push(`Self-rated level: ${rating.selfRatedPercent}%.`);
  if (used.length) lines.push(`Used at: ${used.map((j) => j.company).join(', ')}.`);
  if (projects.length) lines.push(`Demo projects: ${projects.map((p) => p.name).join(', ')}.`);
  return lines.join('\n');
}

export const FALLBACK = `I don't have an answer for that. Try asking about a company, a technology, projects, education or how to get in touch, or email ${email}.`;

export function answer(question: string): string {
  const q = norm(question);

  if (/salary|compensation|\brate\b|sponsor|relocat|availab|notice period/.test(q)) {
    return `That isn't covered here. Please email ${email}.`;
  }
  if (/contact|e-?mail|\bhire\b|reach|get in touch/.test(q)) return `You can email ${name} at ${email}.`;

  for (const [words, id] of companies) {
    if (words.some((w) => mentions(q, w))) {
      const job = profile.jobs.find((j) => norm(j.company).includes(id));
      if (job) return describeJob(job);
    }
  }

  // longest first, so "react" never wins over a longer name
  const terms = [...technologies.keys(), ...Object.keys(ALIASES)].sort((a, b) => b.length - a.length);
  const found = terms.find((t) => mentions(q, t));
  if (found) {
    const term = ALIASES[found] ?? found;
    return technology(term, technologies.get(term) ?? found);
  }

  if (/educat|degree|universit|college|school|stud(y|ied)/.test(q)) {
    return `${name} graduated from UC Berkeley with a degree in Interdisciplinary Studies, focused on computer science, mathematics and psychology.`;
  }
  if (/current|now\b|today|latest|present/.test(q)) return describeJob(profile.jobs[0]);
  if (/project|github|demo|portfolio/.test(q)) {
    return `Projects with live demos:\n${profile.githubProjects.map((p) => `• ${p.name} (${p.tech}): ${p.demo}`).join('\n')}`;
  }
  if (/skill|stack|tech|language|strong|good at|speciali/.test(q)) {
    const top = [...profile.skills].sort((a, b) => b.selfRatedPercent - a.selfRatedPercent).slice(0, 8);
    return `Top self-rated skills:\n${top.map((s) => `• ${s.name} (${s.selfRatedPercent}%)`).join('\n')}`;
  }
  if (/history|jobs|companies|employer|worked|career|resume|résumé/.test(q)) {
    return `Work history:\n${profile.jobs.map((j) => `• ${j.company}: ${j.jobTitle} (${j.dates})`).join('\n')}`;
  }
  if (/experience|years|about|who|background/.test(q)) return profile.about.split(/\r?\n\r?\n/)[0];
  return FALLBACK;
}
