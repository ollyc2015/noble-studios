import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from '../scripts/serve.mjs';
import { buildSite, renderPage } from '../scripts/build.mjs';

test('shared layout renders each route with the correct navigation', async () => {
  for (const route of ['index.html', 'gallery/index.html', 'showcase/index.html', 'privacy/index.html', 'portfolio/stance/index.html', 'portfolio/brew-tea-co/index.html']) {
    const html = await renderPage(route);
    assert.ok(!html.includes('{{'));
    assert.equal((html.match(/<header\b/g) || []).length, 1);
    assert.equal((html.match(/<footer\b/g) || []).length, 1);
    if (route.startsWith('gallery/') || route.startsWith('showcase/')) {
      assert.ok(html.includes(`href="/${route.split('/')[0]}/" aria-current="page"`));
    }
  }
});

test('development and built preview serve pages and media consistently', async t => {
  await buildSite();
  for (const preview of [false, true]) {
    await t.test(preview ? 'preview' : 'development', async () => {
      const server = createServer({ preview });
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
      const base = `http://127.0.0.1:${server.address().port}`;
      try {
        for (const route of ['/', '/gallery/', '/portfolio/stance/', '/index.html']) {
          const response = await fetch(base + route);
          assert.equal(response.status, 200);
          assert.ok((await response.text()).includes('<footer'));
        }
        const head = await fetch(base + '/assets/christmas-film.mp4', { method: 'HEAD' });
        assert.equal(head.status, 200);
        assert.equal(await head.text(), '');
        const size = Number(head.headers.get('content-length'));
        assert.ok(size > 100);
        for (const [range, expected] of [['bytes=0-99', `bytes 0-99/${size}`], ['bytes=-100', `bytes ${size - 100}-${size - 1}/${size}`]]) {
          const response = await fetch(base + '/assets/christmas-film.mp4', { headers: { Range: range } });
          assert.equal(response.status, 206);
          assert.equal(response.headers.get('content-range'), expected);
          assert.equal((await response.arrayBuffer()).byteLength, 100);
        }
        for (const range of ['bytes=999999999999-', 'bytes=50-20', 'bytes=-0', 'invalid']) {
          assert.equal((await fetch(base + '/assets/christmas-film.mp4', { headers: { Range: range } })).status, 416);
        }
        assert.equal((await fetch(base + '/missing/')).status, 404);
        assert.equal((await fetch(base + '/%ZZ')).status, 400);
        assert.equal((await fetch(base + '/', { method: 'POST' })).status, 405);
        assert.equal((await fetch(base + '/..%2fpackage.json')).status, 403);
      } finally {
        server.closeAllConnections();
        await new Promise(resolve => server.close(resolve));
      }
    });
  }
});
