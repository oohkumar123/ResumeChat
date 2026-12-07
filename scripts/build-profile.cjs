// Rebuilds data/profile.json from the portfolio's public content files.
// Usage: node scripts/build-profile.cjs <path to portfolio>/src/content
const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const resume = read('resume.json');
const profile = {
  name: read('contact.json').name,
  email: read('contact.json').email,
  title: read('header.json').subtitle,
  about: read('about.json').description,
  skills: read('expertise.json').skills.map((s) => ({ name: s.name, selfRatedPercent: Number(s.percentage) })),
  jobs: resume.jobs.map(({ id, ...job }) => job),
  portfolioProjects: read('projects.json').items.map((p) => ({
    title: p.title,
    url: p.url,
    work: p.sections.filter((s) => ['What', 'Challenges'].includes(s.title) && s.description).flatMap((s) => s.description.map((d) => d.li)),
  })),
  githubProjects: read('github.json').items.map(({ name, tech, description, demo }) => ({ name, tech, description, demo })),
};
fs.writeFileSync(path.join(__dirname, '..', 'data', 'profile.json'), JSON.stringify(profile, null, 2) + '\n');
