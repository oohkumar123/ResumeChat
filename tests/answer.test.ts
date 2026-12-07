import { describe, expect, it } from 'vitest';
import profile from '../data/profile.json';
import { answer, FALLBACK } from '../lib/answer';

describe('companies', () => {
  it('describes each job', () => {
    for (const [q, company] of [['C3.ai?', 'C3.ai'], ['at Luminii', 'Luminii'], ['Williams Sonoma work', 'Williams Sonoma'],
      ['liveramp', 'Liveramp'], ['What about Visa?', 'Visa'], ['freelance work', 'Independent Contractor']]) {
      expect(answer(q)).toContain(`at ${company}`);
    }
  });
  it('gives the current job', () => {
    expect(answer('What is their current role?')).toContain('C3.ai');
  });
});

describe('technologies', () => {
  it('understands different spellings', () => {
    for (const q of ['Do they know Vue.js?', 'vue experience', 'VueJs']) expect(answer(q)).toContain('Williams Sonoma');
  });
  it('finds skills listed only under a job', () => {
    expect(answer('TypeScript?')).toContain('Used at: C3.ai');
  });
  it('does not confuse Java with JavaScript', () => {
    expect(answer('Do they write Java?')).not.toContain('lists JavaScript');
  });
});

describe('other questions', () => {
  it('covers skills, projects, education, history, background and contact', () => {
    expect(answer('strongest skills')).toContain('HTML (98%)');
    expect(answer('live demos?')).toContain('Shopping Cart');
    expect(answer('Where did they study?')).toContain('UC Berkeley');
    expect(answer('work history')).toContain('Liveramp');
    expect(answer('years of experience')).toContain('15+');
    expect(answer('How can I contact them?')).toContain(profile.email);
  });
  it('does not guess', () => {
    expect(answer('Do they need visa sponsorship?')).toContain("isn't covered");
    expect(answer('What is the weather?')).toBe(FALLBACK);
  });
});

describe('profile data', () => {
  it('holds no phone number or street address', () => {
    const data = JSON.stringify(profile);
    expect(data).not.toMatch(/\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/);
    expect(data).not.toMatch(/\b\d+ [A-Z][a-z]+ (Street|Avenue|Road|Drive|Lane|Court)\b/);
  });
});

describe('questions as visitors phrase them', () => {
  it('answers them', () => {
    expect(answer('where did he study')).toContain('UC Berkeley');
    expect(answer('has he worked with Vue.js')).toContain('Williams Sonoma');
    expect(answer('What is his strongest skill')).toContain('HTML (98%)');
  });
});
