import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSite } from './check.mjs';
export const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export async function renderPage(relative) {
  const source = path.join(projectRoot, 'src/pages', relative);
  let html = await readFile(source, 'utf8');
  for (const name of ['header', 'footer']) {
    let partial = (await readFile(path.join(projectRoot, `src/partials/${name}.html`), 'utf8')).trim();
    if (name === 'header') {
      const route = '/' + relative.replace(/index\.html$/, '');
      partial = partial.replace(`href="${route}"`, `href="${route}" aria-current="page"`);
    }
    html = html.replace(`{{${name}}}`, () => partial);
  }
  if (/\{\{.*?\}\}/.test(html)) throw new Error(`Unresolved template in ${relative}`);
  return html;
}

async function renderDirectory(directory, output, relative = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const next = path.join(relative, entry.name);
    if (entry.isDirectory()) await renderDirectory(path.join(directory, entry.name), output, next);
    else if (entry.name.endsWith('.html')) {
      await mkdir(path.dirname(path.join(output, next)), { recursive: true });
      await writeFile(path.join(output, next), await renderPage(next));
    }
  }
}

export async function buildSite({ checkOnly = false } = {}) {
  const staging = await mkdtemp(path.join(projectRoot, '.build-'));
  try {
    await cp(path.join(projectRoot, 'public'), staging, { recursive: true });
    await renderDirectory(path.join(projectRoot, 'src/pages'), staging);
    await checkSite(staging);
    if (!checkOnly) {
      await rm(path.join(projectRoot, 'dist'), { recursive: true, force: true });
      await rename(staging, path.join(projectRoot, 'dist'));
      console.log('Built static website in dist/');
    }
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildSite({ checkOnly: process.argv.includes('--check') });
}
