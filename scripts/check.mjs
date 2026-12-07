import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
export async function checkSite(directory) {
const root = path.resolve(directory);
async function walk(dir) { const all=[]; for (const e of await readdir(dir,{withFileTypes:true})) { const f=path.join(dir,e.name); all.push(...(e.isDirectory()? await walk(f):[f])); } return all; }
const files=await walk(root); let links=0;
for(const file of files.filter(f=>f.endsWith('.html'))) {
 const html=await readFile(file,'utf8');
 assert.match(html,/<html lang="en-GB">/);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,`${file}: needs one h1`);
 for (const match of html.matchAll(/(?:href|src|data-full|poster)="([^"#]+)"/g)) {
  const url=match[1]; if(!url.startsWith('/'))continue;
  const target=path.join(root,url); let exists=false;
  try { const s=await stat(target); exists=s.isFile() || (s.isDirectory() && (await stat(path.join(target,'index.html'))).isFile()); } catch {}
  assert.ok(exists,`${file}: broken local reference ${url}`); links++;
 }
 for(const match of html.matchAll(/<a\b[^>]*>Contact<\/a>/g)) assert.match(match[0],/href="mailto:hello@noblestudios.co.uk"/);
 assert.ok(!/graphitedemo|wp-content|googletagmanager|web\.archive/.test(html),'No archive or legacy runtime references');
}
for (const file of files.filter(f=>f.endsWith('.jpg'))) { const b=await readFile(file); assert.ok(b[0]===255&&b[1]===216,`Invalid JPEG ${file}`); }
console.log(`Checked ${files.filter(f=>f.endsWith('.html')).length} pages, ${links} local references and all JPEG file signatures.`);

}
