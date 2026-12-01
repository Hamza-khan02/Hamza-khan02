// Rebuilds the Featured Projects table in README.md from projects.json.
// A public repo gets a link to GitHub; a private one shows a lock and no link,
// so the link appears on its own the next time this runs after the repo goes public.
//
// Run: OWNER=<github user> GITHUB_TOKEN=<token> node scripts/update-projects.mjs

import { access, readFile, writeFile } from 'node:fs/promises';

const owner = process.env.OWNER;
const token = process.env.GITHUB_TOKEN;
const START = '<!-- PROJECTS:START -->';
const END = '<!-- PROJECTS:END -->';

if (!owner) throw new Error('Set OWNER to the GitHub username');

async function isPublic(repo) {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'profile-projects-table',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  // A token that cannot see a private repo gets 404 (or 403 from a workflow token).
  if (res.status === 404) return false;
  if (res.status === 403 && res.headers.get('x-ratelimit-remaining') !== '0') return false;
  // Anything else (rate limit, server error) stops the run so the README is left as it was.
  if (!res.ok) throw new Error(`GitHub API returned ${res.status} for ${repo}`);
  const data = await res.json();
  return data.private === false;
}

const cell = (text) => String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const exists = (path) => access(path).then(() => true, () => false);

// Logo: "logo" in projects.json, or assets/logos/<repo in lower case>.svg if that file exists.
async function logoFor(p) {
  const path = p.logo || `assets/logos/${p.repo.toLowerCase()}.svg`;
  return (await exists(path)) ? `<img src="./${path}" width="44" height="44" alt=""><br>` : '';
}

const projects = JSON.parse(await readFile('projects.json', 'utf8'));
const rows = [];
let anyPrivate = false;

for (const p of projects) {
  const pub = await isPublic(p.repo);
  if (!pub) anyPrivate = true;
  let name = (await logoFor(p)) + (pub
    ? `[**${cell(p.name)}**](https://github.com/${owner}/${p.repo})`
    : `**${cell(p.name)}** 🔒`);
  if (p.site) name += `<br>[${cell(p.siteLabel || 'Live')}](${p.site})`;
  rows.push(`| ${name} | ${cell(p.description)} | ${cell(p.tech)} |`);
  console.log(`${pub ? 'public ' : 'private'}  ${p.repo}`);
}

const table = [
  '| Project | What it does | Tech |',
  '|:---:|---|---|',
  ...rows,
  ...(anyPrivate
    ? ['', '<sub>🔒 Private for now. The link shows up here automatically once the repo is public.</sub>']
    : []),
].join('\n');

const readme = await readFile('README.md', 'utf8');
const s = readme.indexOf(START);
const e = readme.indexOf(END);
if (s < 0 || e < s) throw new Error('Project markers not found in README.md');

const next = `${readme.slice(0, s + START.length)}\n\n${table}\n\n${readme.slice(e)}`;
if (next === readme) {
  console.log('No change');
} else {
  await writeFile('README.md', next);
  console.log('README updated');
}
