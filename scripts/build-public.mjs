import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
// Only this generated directory may be replaced. Archives stay in the source tree.
if (path.dirname(output) !== root || path.basename(output) !== 'dist') throw new Error('Invalid build destination');
await fs.rm(output, { recursive: true, force: true });
await fs.mkdir(output);
const files = [
  '_headers', '_redirects', '404.html', 'about-story.html', 'about.html',
  'contact.html', 'favicon.ico', 'hero-app.webp', 'index.html', 'logo-sm.webp',
  'logo.png', 'logo.webp', 'logo2.png', 'manifest.json', 'og-image.png',
  'pricing.html', 'privacy.html', 'robots.txt', 'services.html', 'sitemap.xml',
  'terms.html', 'thanks.html', 'why-ai.html',
];
const directories = ['assets', 'demo', 'dirty-dogs', 'facts', 'hype', 'icons', 'img', 'law', 'logos', 'social-assets', 'tools'];
for (const name of [...files, ...directories]) {
  await fs.cp(path.join(root, name), path.join(output, name), { recursive: true });
}
// The browser and server use the same catalog. Arbitrary visitor prompts never reach the model.
const html = await fs.readFile(path.join(root, 'facts/index.html'), 'utf8');
const match = html.match(/^const DATA = (\{.*\});\r?$/m);
if (!match) throw new Error('Facts catalog not found');
const data = JSON.parse(match[1]);
if (!Object.keys(data).length || Object.values(data).some(a => !Array.isArray(a) || a.some(f => typeof f !== 'string'))) {
  throw new Error('Invalid facts catalog');
}
await fs.mkdir(path.join(root, 'netlify/lib'), { recursive: true });
await fs.writeFile(path.join(root, 'netlify/lib/facts-catalog.mjs'), `export default ${JSON.stringify(data)};\n`);
console.log(`Built public site; ${Object.values(data).flat().length} catalog facts. Internal archives and function source excluded.`);
